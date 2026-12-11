# Pistas

1. El Target dice qué instrucciones existen y en qué qubits.
2. Una instrucción de dos qubits se añade con un diccionario cuyas claves son
   los pares.
3. `target.add_instruction(CZGate(), {par: InstructionProperties(error=1e-2) for par in pares})`.
