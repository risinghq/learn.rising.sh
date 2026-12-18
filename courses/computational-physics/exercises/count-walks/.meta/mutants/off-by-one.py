def count_walks(n):
    def grow(x, y, seen, left):
        if left == 0:
            return 1
        total = 0
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            site = (x + dx, y + dy)
            if site not in seen:
                seen.add(site)
                total += grow(site[0], site[1], seen, left - 1)
                seen.remove(site)
        return total

    return grow(0, 0, {(0, 0)}, n - 1) if n else 1
