# Hints

1. When a promise is done, React renders the waiting component again from the
   start. Read `Weather` line by line and see what that second render does.
2. The second render has to get the same promise as the first. React throws away
   the state and the memos of a component that has not appeared yet, so
   `Weather` itself cannot keep it.
3. `WeatherPage` is outside the `Suspense`, and it does appear. Make the promise
   there, pass it down, and make a new one only when `city` changes.
