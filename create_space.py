# -*- coding: utf-8 -*-
"""
Creates a watsonx.ai deployment space (simpler than a project — no COS required)
and updates .env with SPACE_ID instead of PROJECT_ID.
Run once: python create_space.py
"""
from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path('.env'), override=True)

import os, requests, re

api_key = os.getenv('IBM_API_KEY')
wxai_url = os.getenv('IBM_WATSONX_URL', 'https://us-south.ml.cloud.ibm.com')

# ── IAM token ─────────────────────────────────────────────────
r = requests.post(
    'https://iam.cloud.ibm.com/identity/token',
    data={'grant_type': 'urn:ibm:params:oauth:grant-type:apikey', 'apikey': api_key},
    headers={'Content-Type': 'application/x-www-form-urlencoded'}
)
token = r.json().get('access_token', '')
if not token:
    print('IAM error:', r.json()); exit(1)
print('IAM token: OK')

# ── Create deployment space ────────────────────────────────────
r2 = requests.post(
    f'{wxai_url}/ml/v4/spaces?version=2023-07-07',
    json={
        "name": "EduAI Gujarat Space",
        "description": "IBM Challenge 20 deployment space",
        "type": "cpd"
    },
    headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json', 'ML-Instance-ID': 'openshift'}
)
resp = r2.json()
print(f'HTTP {r2.status_code}:', resp)
