import os, tempfile, unittest, io, uuid

temp = tempfile.TemporaryDirectory()
os.environ.update(
    DATABASE_URL="sqlite:///" + temp.name + "/test.db",
    SUPABASE_URL="",
    GROQ_API_KEY="",
    SEMANTIC="0",
    OCR="0",
)
from main import app, engine, reports, db
from fastapi.testclient import TestClient

client = TestClient(app)
base = "/api/v1/"
payload = dict(
    text="An Example\nSkills\nPython, ML, SQL\nProjects\nBuilt a tool for 30 users\nEducation\nBachelor of Technology",
    jd="Looking for Python, machine learning and Kubernetes",
)


def user():
    response = client.post(
        base + "auth",
        json=dict(
            signup=True,
            email=uuid.uuid4().hex + "@example.org",
            password="test-user-123",
        ),
    )
    return {"Authorization": "Bearer " + response.json()["token"]}


class TestApp(unittest.TestCase):
    def test_score(self):
        x = client.post(base + "analyze-resume", json=payload).json()
        self.assertEqual(x["missing"], ["Kubernetes"])
        self.assertIn("Machine Learning", x["matched"])
        self.assertEqual(
            x["score"],
            round(sum(x["weights"][k] * v for k, v in x["scores"].items()) / 100),
        )
        self.assertEqual(
            x["score"],
            client.post(base + "analyze-resume", json=payload).json()["score"],
        )

    def test_general(self):
        x = client.post(base + "analyze-resume", json={"text": payload["text"]}).json()
        self.assertIsNone(x["job"])
        self.assertEqual(len(x["scores"]), 3)

    def test_isolation(self):
        a, b = user(), user()
        x = client.post(
            base + "analyze-resume", headers=a, json=dict(**payload, save=True)
        ).json()
        url = base + "history/" + x["id"]
        self.assertEqual(client.get(url, headers=b).status_code, 404)
        client.delete(url, headers=b)
        self.assertEqual(client.get(url, headers=a).json()["id"], x["id"])
        self.assertEqual(client.get(base + "history", headers=b).json(), [])
        client.delete(url, headers=a)
        self.assertEqual(client.get(url, headers=a).status_code, 404)
        client.post(base + "logout", headers=a)
        self.assertEqual(client.get(base + "history", headers=a).status_code, 401)

    def test_guest(self):
        x = client.post(base + "analyze-resume", json=dict(**payload, save=True)).json()
        with engine.connect() as c:
            self.assertIsNone(
                c.scalar(db.select(reports.c.id).where(reports.c.id == x["id"]))
            )

    def test_formats(self):
        for ext, path in [("pdf", "generate-pdf"), ("docx", "docx"), ("txt", None)]:
            blob = (
                client.post(base + path, json={"body": payload["text"]}).content
                if path
                else payload["text"].encode()
            )
            res = client.post(
                base + "upload-resume", files={"file": ("test." + ext, blob)}
            )
            self.assertIn("Python", res.json()["text"])

    def test_invalid(self):
        for name, body in [
            ("bad.pdf", b"not a pdf"),
            ("a.exe", b"x" * 90),
            ("bad.docx", b"PK"),
            ("scan.txt", b""),
            ("large.txt", b"x" * 5242881),
        ]:
            self.assertIn(
                client.post(
                    base + "upload-resume", files={"file": (name, body)}
                ).status_code,
                [413, 422],
            )

    def test_ai(self):
        self.assertEqual(
            client.post(base + "chat", json=dict(**payload, task="help")).status_code,
            400,
        )
