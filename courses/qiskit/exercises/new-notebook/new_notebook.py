import json


def new_notebook(cells):
    # TODO: build the notebook with one cell per [kind, text] pair
    return json.dumps({"cells": [], "metadata": {}, "nbformat": 4, "nbformat_minor": 5})
