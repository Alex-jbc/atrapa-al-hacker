import json
import unittest

from aws.veredicto.lambda_function import lambda_handler


class Veredicto(unittest.TestCase):
    def setUp(self):
        self.informe = dict(casoId=0, hipotesis=1,
                            evidencias=["marcador/.publicacion.log", "arbitraje/acta.txt"])

    def respuesta(self, metodo="POST", **cambios):
        evento = {"requestContext": {"http": {"method": metodo}},
                  "body": json.dumps({**self.informe, **cambios})}
        return lambda_handler(evento, None)

    def test_veredicto(self):
        self.assertTrue(json.loads(self.respuesta()["body"])["correcto"])
        self.assertFalse(json.loads(self.respuesta(hipotesis=0)["body"])["correcto"])
        distractor = ["arbitraje/acta.txt", "cabina/operador.txt"]
        self.assertFalse(json.loads(self.respuesta(evidencias=distractor)["body"])["correcto"])

    def test_datos_invalidos(self):
        for cambios in [dict(casoId=True), dict(hipotesis=-1), dict(evidencias=["a", "a"]),
                        dict(evidencias=["/acta", "b"]), dict(evidencias=["a"])]:
            with self.subTest(**cambios):
                self.assertEqual(self.respuesta(**cambios)["statusCode"], 400)
        self.assertEqual(self.respuesta("GET")["statusCode"], 405)

    def test_motivos(self):
        self.assertEqual(json.loads(self.respuesta(hipotesis=0)["body"])["motivo"], "hipotesis")
        pruebas = ["arbitraje/acta.txt", "cabina/operador.txt"]
        self.assertEqual(json.loads(self.respuesta(evidencias=pruebas)["body"])["motivo"], "pruebas")
        self.assertEqual(self.respuesta(evidencias=pruebas + ["marcador/.publicacion.log"])["statusCode"], 400)

    def test_inscripciones(self):
        from itertools import permutations
        pruebas = ["oficina/atencion.txt", "kiosco/cola.log", "servidor/entradas.log"]
        self.informe.update(casoId=1, hipotesis=2, comparacion=["OP-46", "2", "82"])
        for orden in permutations(pruebas):
            with self.subTest(orden=orden):
                resultado = json.loads(self.respuesta(evidencias=orden)["body"])
                self.assertTrue(resultado["correcto"])
                self.assertIn("81", resultado["mensaje"])
        for incompleto in [pruebas[:2], pruebas[:2] + pruebas[:1], pruebas + ["oficina/aviso.txt"]]:
            self.assertEqual(self.respuesta(evidencias=incompleto)["statusCode"], 400)
        incorrecto = pruebas[:2] + ["kiosco/impresora.log"]
        resultado = json.loads(self.respuesta(evidencias=incorrecto)["body"])
        self.assertFalse(resultado["correcto"])
        self.assertEqual(resultado["motivo"], "pruebas")

    def test_comparacion(self):
        self.informe.update(casoId=1, hipotesis=2, evidencias=[
            "servidor/entradas.log", "oficina/atencion.txt", "kiosco/cola.log"])
        for datos, motivo in [
            (["OP-45", "2", "82"], "operacion"),
            (["OP-46", "3", "82"], "reintentos"),
            (["OP-46", "2", "81"], "turno"),
            (["OP-46", "2", "82"], "correcto"),
        ]:
            resp = json.loads(self.respuesta(comparacion=datos)["body"])
            self.assertEqual(resp["motivo"], motivo)
            self.assertEqual(resp["correcto"], motivo == "correcto")
        self.assertEqual(self.respuesta()["statusCode"], 400)
        for datos in [None, ["OP-46"], ["OP-46", 2, "82"], ["", "", ""], ["OP-46", " ", "82"]]:
            self.assertEqual(self.respuesta(comparacion=datos)["statusCode"], 400)

    def test_formato_http(self):
        self.assertEqual(self.respuesta(comparacion=["a","b","c"])["statusCode"], 400)
        evento = {"requestContext": {"http": {"method": "POST"}}}
        for raw in [None, "{", "[]", " " * 4096 + json.dumps(self.informe), "[" * 2000]:
            self.assertEqual(lambda_handler({**evento, "body": raw}, None)["statusCode"], 400)

    def test_custodia(self):
        from itertools import permutations
        pruebas = ["recepcion/inventario.txt", "sensor/alerta.log", "boveda/envios.log"]
        self.informe.update(casoId=2, hipotesis=2, evidencias=pruebas)
        self.assertEqual(self.respuesta()["statusCode"], 400)
        self.informe["comparacion"] = ["18:21", "ARCHIVO", "18:22"]
        for orden in permutations(pruebas):
            with self.subTest(orden=orden):
                self.assertTrue(json.loads(self.respuesta(evidencias=orden)["body"])["correcto"])
        for i, motivo in enumerate(("ensayo", "destino", "envio")):
            datos = self.informe["comparacion"].copy()
            datos[i] = "otro"
            self.assertEqual(json.loads(self.respuesta(comparacion=datos)["body"])["motivo"], motivo)
        self.assertEqual(self.respuesta(evidencias=pruebas[:2])["statusCode"], 400)
        self.assertEqual(self.respuesta(evidencias=pruebas[:2]+[pruebas[0]])["statusCode"], 400)
        self.assertEqual(json.loads(self.respuesta(hipotesis=0)["body"])["motivo"], "hipotesis")
        self.assertEqual(json.loads(self.respuesta(evidencias=pruebas[:2]+["recepcion/entrega.txt"])["body"])["motivo"], "pruebas")
