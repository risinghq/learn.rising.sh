struct Dual <: Number
    value::Float64
    slope::Float64
end

Base.:+(a::Dual, b::Dual) = Dual(a.value + b.value, a.slope + b.slope)
Base.:-(a::Dual, b::Dual) = Dual(a.value - b.value, a.slope - b.slope)
Base.:*(a::Dual, b::Dual) = Dual(a.value * b.value, a.slope * b.value + a.value * b.slope)
Base.sin(a::Dual) = Dual(sin(a.value), cos(a.value) * a.slope)
Base.exp(a::Dual) = Dual(exp(a.value), exp(a.value) * a.slope)

Base.convert(::Type{Dual}, x::Real) = Dual(x, 0)
Base.promote_rule(::Type{Dual}, ::Type{<:Real}) = Dual

derivative(f, x) = f(Dual(x, 1)).slope

println("d/dx of x sin(x) at 1: ", derivative(x -> x * sin(x), 1.0))
