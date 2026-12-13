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

<details>
<summary>Result</summary>

Always 0. If the first measurement gave 1, the X returns the qubit to 0. If it
gave 0, it was already there. The `if` corrects the chance with feedforward. If
you bet on chance, you forgot that the `if` acts before the second measurement.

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

<details>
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

<details>
<summary>Answer</summary>

1 comes out more often. If the first bit was 0, the second Hadamard leaves the
qubit in $|+\rangle$ and the measurement is random. If it was 1, the `z` only
changes the phase and the second measurement gives 1 for sure. In total, 1 comes
out about three times in four.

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

## `stretch`: relative times

On hardware, times matter. Since Qiskit 2.0, a `delay` can have a `stretch`
duration: relative instead of absolute. Its concrete value is resolved at
compile time, when the length of each calibrated gate is known.

A typical use: while qubit 0 runs a conditional block, qubit 1 waits idle and
collects errors. We apply dynamical decoupling to it: delay `s`, X, delay `2s`,
X, delay `s`. A pair of barriers marks the interval, and the compiler picks `s`
so that everything fills exactly that time.

```python
padding = QuantumCircuit(2)
s = padding.add_stretch("s")
padding.delay(s, 1)
padding.x(1)
padding.delay(expr.mul(s, 2), 1)
padding.x(1)
padding.delay(s, 1)
padding.barrier()
```

A numeric example: qubit 0 waits 100 time units. On qubit 1 there are three
delays `a` and three X gates of 8 units each. The equation is

$$3a + 3 \cdot 8 = 100 \;\Rightarrow\; a = 25,\ \text{remainder } 1$$

In the IBM service, the remainder is added to the first delay that uses the
stretch: 26, 25, 25.

Hardware support is experimental, with limits: one stretch per set of qubits
between barriers, each stretch in a single region between barriers, expressions
of the form $X \cdot \text{stretch} + Y$ and never negative delays.

**Calculate.** Qubit 0 waits `delay(60)` and qubit 1 carries
`a, X, a, X, a, X, a`, with each X of 8 units. What is `a`?

<details>
<summary>Answer</summary>

$4a + 3 \cdot 8 = 60$, so $a = 9$.

</details>

## Your turn

Three exercises: predict what comes out when you correct the coin with
`if_test`, change the condition so the final result is always 1, and write the
function that repeats the experiment with `while_loop` until it measures 1.

```exercise
coin-fix
always-one
until-one
```

## To think about

- Measuring in the middle changes what a circuit can do. Which circuit that you
  already know would gain from a mid-circuit measurement?
- The `while_loop` repeats until the bit holds what you ask. What happens if the
  experiment never gives that result? How would you bound the attempts?

## Summary

- A dynamic circuit measures midway and decides: feedforward.
- `if_test` (+ `else_`), `switch` (+ `case.DEFAULT`), `for_loop` and
  `while_loop`, always with `with`.
- `qiskit.circuit.classical.expr` computes parities and `store` saves results
  for reuse.
- `stretch` gives relative durations that the compiler resolves.

To go further on your own:

- Run the `while_loop` in Aer and check that `11` never appears.
- Original guides:
  [classical-feedforward-and-control-flow](https://quantum.cloud.ibm.com/docs/en/guides/classical-feedforward-and-control-flow)
  and [stretch](https://quantum.cloud.ibm.com/docs/en/guides/stretch).
