class Job:
    def __init__(self, tags):
        self.tags = list(tags)

    def update_tags(self, tags):
        self.tags = list(dict.fromkeys(tags))
        return self.tags


def add_tag(job, tag):
    return job.update_tags([*job.tags, tag])
