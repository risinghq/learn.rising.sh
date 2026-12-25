# Classical control and feedforward

So far the circuits were fixed: gates and, at the end, measurements. Dynamic
circuits measure qubits in the middle of the run and, depending on the result,
decide what to do next, inside the circuit itself. This is called classical
feedforward.

You need to know how to use the Qiskit Aer `Sampler`, from the simulation unit.

## The four constructs

Feedforward already has concrete uses: preparing GHZ or W states with shallow
circuits, entangling distant qubits on the same chip, or sampling IQP-type
circuits. Qiskit offers four constructs, each one a circuit method used with
`with`:

| Construct | Method       |
| --------- | ------------ |
| if / else | `if_test`    |
| switch    | `switch`     |
| for       | `for_loop`   |
| while     | `while_loop` |

## `if`: correct the chance

### Before the first `if`, bet

A Hadamard and a measurement: the bit comes out 0 or 1 at random. If it came out
1, an X is applied and the qubit is measured again. What comes out in the second
measurement?

1. 0 or 1 at random again.
2. Always 0.
3. Always 1.

<details data-answer="2">
<summary>Result</summary>

Always 0. If the first measurement gave 1, the X returns the qubit to 0. If it
gave 0, it was already there. The `if` corrects the chance with feedforward.

</details>

To simulate dynamic circuits you use the Qiskit Aer `Sampler`:

```python
from qiskit import QuantumCircuit, QuantumRegister, ClassicalRegister
from qiskit_aer.primitives import SamplerV2

qubits = QuantumRegister(1, "q")
clbits = ClassicalRegister(1, "c")
circuit = QuantumCircuit(qubits, clbits)
(q0,), (c0,) = qubits, clbits

circuit.h(q0)
circuit.measure(q0, c0)
with circuit.if_test((c0, 1)):
    circuit.x(q0)
circuit.measure(q0, c0)

print(SamplerV2().run([circuit]).result()[0].data.c.get_counts())
```

```text
{'0': 1024}
```

## `else` and conditions on registers

The `with` of `if_test` can keep an `else_` object, which opens the opposite
block. The condition can also compare a whole register with an integer:
`(clbits, 0b001)` holds when the bits are `001`. In the Qiskit drawing, the
condition appears as circles on the classical bits: filled for 1, empty for 0.

```python
three = QuantumCircuit(QuantumRegister(3, "q"), ClassicalRegister(3, "c"))
q = three.qubits
cr = three.cregs[0]

with three.if_test((cr[0], 1)) as else_:
    three.h(q[1])
with else_:
    three.x(q[1])

with three.if_test((cr, 0b001)):
    three.x(q[2])
```

## `switch`

`switch` chooses between several cases by the value of a bit or a register. Each
case opens with `case`, and one case can cover several values. `case.DEFAULT`
runs if no other case matches. And unlike other languages, only one block runs:
there is no fall-through to the next case.

```python
with three.switch(cr) as case:
    with case(0b000, 0b011):
        three.z(q[2])
    with case(0b001):
        three.y(q[2])
    with case(case.DEFAULT):
        three.x(q[2])
```

## `for` and `while`

`for_loop` repeats operations over a sequence of values. `while_loop` repeats
while a condition holds. Careful: it repeats _while_, not _until_ it holds.

### Before the `while`, bet

The circuit applies a Hadamard to two qubits and measures them, and repeats
while `11` comes out. When it ends, how often do you think `11` will appear?

1. Every time: that is what it waits for.
2. About a quarter of the time.
3. Never.

<details data-answer="3">
<summary>Result</summary>

Never: the loop ends only when something else comes out. The other three results
appear with similar frequencies.

</details>

```python
q2 = QuantumRegister(2, "q")
c2 = ClassicalRegister(2, "c")
loop = QuantumCircuit(q2, c2)

with loop.for_loop(range(5)) as _:
    loop.x(q2[0])

loop.h([q2[0], q2[1]])
loop.measure([q2[0], q2[1]], [c2[0], c2[1]])
with loop.while_loop((c2, 0b11)):
    loop.h([q2[0], q2[1]])
    loop.measure([q2[0], q2[1]], [c2[0], c2[1]])

print(SamplerV2(seed=5).run([loop], shots=1024).result()[0].data.c.get_counts())
```

```text
{'01': 352, '00': 307, '10': 365}
```

**Think.** In this circuit, after the Hadamard and the measurement, the `switch`
applies `h` if 0 came out and `z` if 1 came out, and then it measures again.
What comes out more often in the second measurement?

```python
coin = QuantumCircuit(qubits, clbits)
coin.h(q0)
coin.measure(q0, c0)
with coin.switch(c0) as case:
    with case(0):
        coin.h(q0)
    with case(1):
        coin.z(q0)
coin.measure(q0, c0)
```

<details data-kind="written" data-id="switch-coin">
<summary>Answer</summary>

1 comes out more often. If the first bit was 0, the second Hadamard leaves the
qubit in $| + chevron.r$ and the measurement is random. If it was 1, the `z`
only changes the phase and the second measurement gives 1 for sure. In total, 1
comes out about three times in four.

- 1 comes out more often.
- After a first 0, the second measurement is random.
- After a first 1, the second measurement gives 1 for sure.
- In total, 1 comes out about three times in four.

</details>

## Classical expressions

The `qiskit.circuit.classical` module lets you compute with bits during the run.
`expr.lift` turns a bit into an expression, and `expr.bit_xor` computes the
parity of several. With this you prepare a GHZ state of many qubits with a
shallow circuit: you create Bell pairs, measure the qubits that join them and
correct each qubit with an X if the parity of the earlier measurements is odd.

`store` saves the result of an expression in another register so you can reuse
it. Here it saves the NOT of a whole register at once, in parallel, instead of
negating bit by bit.

```python
from qiskit.circuit.classical import expr

qr = QuantumRegister(4, "q")
mr = ClassicalRegister(3, "m")
temp = ClassicalRegister(3, "t")
qc = QuantumCircuit(qr, mr, temp)
qc.h([qr[0], qr[1], qr[2]])
qc.measure([qr[0], qr[1], qr[2]], [mr[0], mr[1], mr[2]])

parity = expr.lift(mr[0])
for k in [1, 2]:
    parity = expr.bit_xor(mr[k], parity)
with qc.if_test(parity):
    qc.x(qr[3])

qc.store(temp, expr.bit_not(mr))
```

## A GHZ state in constant depth

The usual GHZ circuit is a chain of `cx`. Each one waits for the previous one,
so the depth grows with the number of qubits. With feedforward it does not.

Put each data qubit in $| + chevron.r$, and one extra qubit between each pair of
neighbors. The extra qubit measures whether its two neighbors are equal. After
that, the data qubits are in a GHZ state, except that some of them are flipped.
The parity of the first $k$ measurements says whether qubit $k$ is flipped:

```python
def chain_ghz(n):
    chain = QuantumCircuit(QuantumRegister(n, "d"), ClassicalRegister(n, "out"))
    chain.h(0)
    for k in range(n - 1):
        chain.cx(k, k + 1)
    chain.measure(range(n), range(n))
    return chain


def flat_ghz(n):
    data, extra = QuantumRegister(n, "d"), QuantumRegister(n - 1, "a")
    middle, out = ClassicalRegister(n - 1, "m"), ClassicalRegister(n, "out")
    flat = QuantumCircuit(data, extra, middle, out)
    flat.h(data)
    flat.cx(data[:-1], extra)
    flat.cx(data[1:], extra)
    flat.measure(extra, middle)
    parity = expr.lift(middle[0])
    for k in range(1, n):
        if k > 1:
            parity = expr.bit_xor(parity, middle[k - 1])
        with flat.if_test(parity):
            flat.x(data[k])
    flat.measure(data, out)
    return flat


for n in (3, 5, 8):
    depths = [c.depth(lambda i: i.operation.name == "cx") for c in (chain_ghz(n), flat_ghz(n))]
    print(n, depths)
print(SamplerV2(seed=5).run([flat_ghz(5)]).result()[0].data.out.get_counts())
```

```text
3 [2, 2]
5 [4, 2]
8 [7, 2]
{'00000': 526, '11111': 498}
```

The `cx` depth stays at 2. You pay with $n - 1$ extra qubits, and with a new
kind of error. If one middle bit is read wrong, every data qubit after it gets
the wrong correction. With a readout error of 2 % on the extra qubits alone:

```python
from qiskit_aer.noise import NoiseModel, ReadoutError

noise = NoiseModel()
for extra_qubit in range(5, 9):
    noise.add_readout_error(ReadoutError([[0.98, 0.02], [0.02, 0.98]]), [extra_qubit])
noisy = SamplerV2(seed=5, options={"backend_options": {"noise_model": noise}})
counts = noisy.run([flat_ghz(5)], shots=20_000).result()[0].data.out.get_counts()
print(f"{(counts['00000'] + counts['11111']) / 20_000:.3f}, expected {0.98**4:.3f}")
```

```text
0.920, expected 0.922
```

So the fraction of good shots falls as $0.98^(n - 1)$. The flat circuit wins
only when the time that it saves costs the chain more than that. The next lesson
counts that time.

You only care about the last data qubit. A single middle bit is read wrong.
Which one has to be wrong for the last qubit to come out flipped?

1. Only the first.
2. Only the last, the one next to it.
3. Any of them.

<details data-answer="3">
<summary>Result</summary>

Any of them. The last qubit is corrected with the parity of all the middle bits,
and one wrong bit changes the parity wherever it is. The first data qubit is the
opposite: it gets no correction, so no middle bit can harm it.

</details>

## `stretch`: relative times

On hardware, times matter. Since Qiskit 2.0, a `delay` can have a `stretch`
duration: relative instead of absolute. Its concrete value is resolved at
compile time, when the length of each calibrated gate is known.

A typical use: while qubit 0 runs a conditional block, qubit 1 waits idle and
collects errors. We apply dynamical decoupling to it: delay `s`, X, delay `2s`,
X, delay `s`. A pair of barriers marks the interval, and the compiler picks `s`
so that the delays fill exactly the time of the block.

```python
padding = QuantumCircuit(2, 1)
s = padding.add_stretch("s")
padding.barrier()
with padding.if_test((padding.clbits[0], 1)):
    padding.x(0)
padding.delay(s, 1)
padding.x(1)
padding.delay(expr.mul(s, 2), 1)
padding.x(1)
padding.delay(s, 1)
padding.barrier()
```

A numeric example: qubit 0 waits 100 time units. On qubit 1 there are three
delays `a` and three X gates of 8 units each. The equation is

$$
3 a + 3 dot 8 = 100 thick => thick a = 25 , "remainder " 1
$$

In the IBM service, the remainder is added to the first delay that uses the
stretch: 26, 25, 25.

Hardware support is experimental, with limits: one stretch per set of qubits
between barriers, each stretch in a single region between barriers, expressions
of the form $X dot "stretch" + Y$ and never negative delays.

**Calculate.** Qubit 0 waits `delay(60)` and qubit 1 carries
`a, X, a, X, a, X, a`, with each X of 8 units. What is `a`?

<details data-kind="number" data-answer="9">
<summary>Answer</summary>

$4 a + 3 dot 8 = 60$, so $a = 9$.

</details>

## What goes wrong

**Reading the register backwards.** In `0b001`, the 1 is bit 0, on the right.
Here bit 0 is 1, and the condition asks for bit 2. The block never runs, and
there is no error:

```python
wrong = QuantumCircuit(QuantumRegister(3, "q"), ClassicalRegister(3, "c"))
wrong.x(0)
wrong.measure(range(3), range(3))
with wrong.if_test((wrong.cregs[0], 0b100)):
    wrong.x(1)
wrong.measure(range(3), range(3))
print(SamplerV2().run([wrong]).result()[0].data.c.get_counts())
```

```text
{'001': 1024}
```

**Reading a bit before its measurement.** All bits start at 0. A condition on a
bit that is measured later sees that 0, and again nothing warns you.

**A loop with no limit.** If each try succeeds with probability $p$, a
`while_loop` needs $1 / p$ tries on average, but some shots need many more. With
$p = 1 / 4$, after 10 tries about 6 % of the shots are still in the loop
($0.75^10 = 0.056$). With $p = 0$ the loop never ends. Use `for_loop` with a
fixed number of tries, and call `break_loop` inside an `if_test` when one
succeeds. The last exercise does this.

```exercise
coin-fix
always-one
until-one
bounded-retry
```

## Summary

- A dynamic circuit measures midway and decides: feedforward.
- `if_test` (+ `else_`), `switch` (+ `case.DEFAULT`), `for_loop` and
  `while_loop`, always with `with`.
- `qiskit.circuit.classical.expr` computes parities and `store` saves results
  for reuse.
- Feedforward prepares a GHZ state with a `cx` depth of 2 for any size. The
  price is extra qubits and readout errors that spread.
- `stretch` gives relative durations that the compiler resolves.

To go further on your own:

- Run the `while_loop` in Aer and check that `11` never appears.
- Original guides:
  [classical-feedforward-and-control-flow](https://quantum.cloud.ibm.com/docs/en/guides/classical-feedforward-and-control-flow)
  and [stretch](https://quantum.cloud.ibm.com/docs/en/guides/stretch).
