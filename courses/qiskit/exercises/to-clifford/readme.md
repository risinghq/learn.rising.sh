# Round to Clifford angles

Write `to_clifford(params)`: it takes a list or an array of angles and returns
an array of the same shape with each angle rounded to the **nearest** multiple
of $pi / 2$, not rounded down. It must also work with negative angles or angles
larger than $2 pi$. For example, `to_clifford([0.1, 2.0, 4.0])` returns $[ 0 ,
pi / 2 , 3 pi / 2 ]$.
