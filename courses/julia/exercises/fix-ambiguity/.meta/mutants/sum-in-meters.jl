abstract type Length end

struct Meters <: Length
    v::Float64
end

struct Feet <: Length
    v::Float64
end

const FOOT = 0.3048

meters(x::Meters) = x.v
meters(x::Feet) = FOOT * x.v

Base.:+(a::Length, b::Length) = Meters(meters(a) + meters(b))
Base.:+(a::Feet, b::Length) = Feet((meters(a) + meters(b)) / FOOT)
Base.:+(a::Length, b::Feet) = Feet((meters(a) + meters(b)) / FOOT)

Base.:+(a::Feet, b::Feet) = Meters(meters(a) + meters(b))

println("Feet(3) + Feet(4) = ", Feet(3) + Feet(4))
