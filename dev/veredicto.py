"""Puente de desarrollo. El controlador de producción recibe el mismo evento HTTP v2."""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1] / "aws" / "veredicto"))
from lambda_function import lambda_handler

evento = {"requestContext": {"http": {"method": "POST"}}, "body": sys.stdin.read()}
print(json.dumps(lambda_handler(evento, None)))
