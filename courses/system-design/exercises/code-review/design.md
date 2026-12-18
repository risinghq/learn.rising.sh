# Short-code design review

## What breaks

> List each problem with the plan. Say what a user sees when it happens, and how
> often, with numbers.

## Fix

> Write the design you would ship: how a code is made, how long it is, which
> characters it uses, and how it is written.

## Check

- [ ] I worked out that six characters end up about 11% full, so different URLs
      share a code hundreds of millions of times.
- [ ] I said that the plain put lets a new link overwrite an older one without
      an error.
- [ ] My fix writes only when the code is absent, and makes a different code
      when it is not.
- [ ] My codes leave out characters that are misread on a poster.
- [ ] I said whether the same URL should still get the same code, and what that
      costs.
