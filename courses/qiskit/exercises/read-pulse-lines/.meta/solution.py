def parse_lines(text):
    records = []
    for line in text.splitlines():
        branch, instruction, channel, start, duration, pulse = line.strip().split(",")
        records.append(
            {
                "branch": branch,
                "instruction": instruction,
                "channel": channel,
                "start": int(start),
                "duration": int(duration),
                "pulse": pulse,
            }
        )
    return records
