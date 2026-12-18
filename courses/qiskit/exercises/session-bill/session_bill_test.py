from session_bill import session_bill


def check(jobs, closed, expected, **options):
    got = session_bill(jobs, closed, **options)
    assert got == expected, (
        f"For jobs = {jobs}, closed = {closed} and {options}, `session_bill` returns {got}."
    )


def test_charges_the_short_waits():
    check([(0, 5), (15, 20), (30, 35)], 35, 35)


def test_stops_charging_after_the_ttl():
    check([(0, 5), (305, 310)], 310, 70)


def test_charges_the_wait_before_close():
    check([(0, 5)], 25, 25)
    check([(0, 5)], 1000, 65)


def test_accepts_jobs_in_any_order():
    check([(30, 35), (0, 5), (15, 20)], 35, 35)


def test_does_not_charge_before_the_first_job():
    check([(100, 105)], 105, 5)


def test_uses_the_given_ttl():
    check([(0, 5), (105, 110)], 110, 40, ttl=30)


def test_charges_nothing_without_jobs():
    check([], 500, 0)
