# -*- coding: utf-8 -*-
"""
Creates a new watsonx.ai project and updates .env with the correct PROJECT_ID.
Run once: python create_project.py
"""
from dotenv import load_dotenv
from pathlib import Path
load_dotenv(Path('.env'), override=True)

import os, requests, re

api_key = os.getenv('IBM_API_KEY')
url     = os.getenv('IBM_WATSONX_URL', 'https://us-south.ml.cloud.ibm.com')

# ── Step 1: IAM token ─────────────────────────────────────────
r = requests.post(
    'https://iam.cloud.ibm.com/identity/token',
    data={'grant_type': 'urn:ibm:params:oauth:grant-type:apikey', 'apikey': api_key},
    headers={'Content-Type': 'application/x-www-form-urlencoded'}
)
token = r.json().get('access_token', '')
if not token:
    print('IAM error:', r.json()); exit(1)
print('IAM token: OK')

# ── Step 2: Get storage GUID (required for project creation) ──
r2 = requests.get(
    'https://api.dataplatform.cloud.ibm.com/v2/connections?type=bluemixobjectstorage&marketplace=wdp&flat=false',
    headers={'Authorization': f'Bearer {token}'}
)
cos_list = r2.json().get('resources', [])

# ── Step 3: Create project ────────────────────────────────────
payload = {
    "name": "EduAI Gujarat",
    "description": "IBM Challenge 20 – AI-Powered Personalized Learning Platform",
    "generator": "eduai-gujarat",
    "type": "ml",
    "storage": {"type": "bmcos_object_storage", "guid": cos_list[0]['metadata']['guid']} if cos_list else {"type": "assetfiles"}
}

r3 = requests.post(
    'https://api.dataplatform.cloud.ibm.com/v2/projects',
    json=payload,
    headers={'Authorization': f'Bearer {token}', 'Content-Type': 'application/json'}
)
resp = r3.json()

if r3.status_code in (200, 201):
    project_id = resp.get('location', '').split('/')[-1] or resp.get('metadata', {}).get('guid', '')
    print(f'\nProject created successfully!')
    print(f'Project ID: {project_id}')

    # Update .env
    env_path = Path('.env')
    env_text = env_path.read_text(encoding='utf-8')
    env_text = re.sub(r'^IBM_PROJECT_ID=.*$', f'IBM_PROJECT_ID={project_id}', env_text, flags=re.MULTILINE)
    env_path.write_text(env_text, encoding='utf-8')
    print(f'.env updated with new Project ID: {project_id}')
else:
    print(f'\nProject creation failed (HTTP {r3.status_code}):')
    print(resp)
    print('\nFallback: Please manually create a project at:')
    print('  https://dataplatform.cloud.ibm.com')
    print('  -> New project -> Create an empty project')
    print('  -> Copy the Project ID from Manage tab -> paste into .env as IBM_PROJECT_ID')
