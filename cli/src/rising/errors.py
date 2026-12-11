"""The one error the CLI shows its user: a stable reason and a message."""


class CliError(Exception):
    def __init__(self, reason: str, message: str) -> None:
        super().__init__(message)
        self.reason = reason
