import urllib.parse

BASE = "https://resource-controller.cloud.ibm.com/v2/resource_instances/"


def instance_url(crn):
    return BASE + urllib.parse.quote(crn, safe="")
