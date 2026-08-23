# -*- coding: utf-8 -*-
from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path('.env'), override=True)

import os, requests

api_key = os.getenv('IBM_API_KEY')
print(f"Using API key: {api_key[:8]}...")

# Step 1: Get IAM token
r = requests.post(
    'https://iam.cloud.ibm.com/identity/token',
    data={'grant_type': 'urn:ibm:params:oauth:grant-type:apikey', 'apikey': api_key},
    headers={'Content-Type': 'application/x-www-form-urlencoded'}
)
j = r.json()
token = j.get('access_token', '')
if not token:
    print('IAM token error:', j)
    exit(1)
print("IAM token: OK\n")

# Step 2: List projects
r2 = requests.get(
    'https://api.dataplatform.cloud.ibm.com/v2/projects',
    headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
)
data = r2.json()
projects = data.get('resources', [])
if not projects:
    print('No projects found or error:')
    print(data)
else:
    print(f"Found {len(projects)} project(s):\n")
    for p in projects:
        m = p.get('metadata', {})
        e = p.get('entity', {})
        print(f"  ID    : {m.get('guid')}")
        print(f"  Name  : {e.get('name')}")
        print(f"  Region: {m.get('location')}")
        print()
