struct Dual <: Number
    value::Float64
    slope::Float64
end

Base.:+(a::Dual, b::Dual) = Dual(a.value + b.value, a.slope + b.slope)
Base.:-(a::Dual, b::Dual) = Dual(a.value - b.value, a.slope - b.slope)

Base.convert(::Type{Dual}, x::Real) = Dual(x, 0)
Base.promote_rule(::Type{Dual}, ::Type{<:Real}) = Dual

function derivative(f, x)
    # your code here
    return 0.0
end

println("d/dx of x sin(x) at 1: ", derivative(x -> x * sin(x), 1.0))
