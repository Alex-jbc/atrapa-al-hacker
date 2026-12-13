import json
from pathlib import Path

SOLUCIONES = json.loads(Path(__file__).with_name("soluciones.json").read_text(encoding="utf-8"))

def lambda_handler(event, context):
    def responder(status, payload):
        return {"statusCode": status, "headers": {"Content-Type": "application/json"},
                "body": json.dumps(payload, ensure_ascii=False)}
    if event.get("requestContext", {}).get("http", {}).get("method") != "POST":
        return responder(405, {"error": "Usa POST"})
    try:
        body = json.loads(event.get("body") or "{}")
        caso, decision, pruebas = body["casoId"], body["hipotesis"], body["evidencias"]
        if type(caso) is not int or not 0 <= caso < len(SOLUCIONES):
            raise ValueError
        # Los clientes anteriores solo envían hipótesis y pruebas.
        comparacion = body.get("comparacion")
        if "campos" in SOLUCIONES[caso] and "comparacion" not in body:
            raise ValueError
        if "comparacion" in body and (
            "comparacion" not in SOLUCIONES[caso] or not isinstance(comparacion, list)
            or len(comparacion) != 3 or not all(isinstance(x, str) and x for x in comparacion)
        ):
            raise ValueError
        total = len(SOLUCIONES[caso]["proof"])
        if type(decision) is not int or not 0 <= decision < 3 or not isinstance(pruebas, list) or len(pruebas) != total or not all(isinstance(x,str) for x in pruebas):
            raise ValueError
        if len(set(pruebas)) != total or any(not x or x.startswith("/") for x in pruebas):
            raise ValueError
    except (ValueError, TypeError, KeyError):
        return responder(400, {"error": "Informe inválido"})
    caso = SOLUCIONES[caso]
    motivo = "hipotesis" if decision != caso["answer"] else (
        "pruebas" if set(pruebas) != set(caso["proof"]) else "correcto")
    if motivo == "correcto" and comparacion is not None:
        for dato, esperado, campo in zip(comparacion, caso["comparacion"], caso.get("campos", ("operacion", "reintentos", "turno"))):
            if dato != esperado:
                motivo = campo
                break
    ok = motivo == "correcto"
    return responder(200, {"correcto": ok, "motivo": motivo,
                           "mensaje": caso["end"] if ok else "Revisa las pruebas."})
