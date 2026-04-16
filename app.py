from __future__ import annotations

import base64
import json
import os
from datetime import datetime, timezone
from io import BytesIO

import qrcode
from flask import Flask, flash, redirect, render_template, request, session, url_for


def create_app() -> Flask:
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.getenv("FLASK_SECRET_KEY", "dev-secret-change-me")
    app.config["PROM_LOCATION_URL"] = os.getenv(
        "PROM_LOCATION_URL", "https://maps.app.goo.gl/nhEZ8ycXGgt2PrW1A"
    )
    intro_comments_raw = os.getenv(
        "PROM_INTRO_COMMENTS",
        (
            "Hej Freja. ||"
            "Jeg ved godt jeg har været lidt langsom til at spørge dig til galla......||"
            "Men jeg havde en anden plan, som desværre blev skrottet - så du må leve med, hvad end det her er :)||"
            "Dog skal jeg lige have dig til at svare helt ærligt på nogle spørgsmål ||"
            "Lille sidenote, jeg prøvede ikke at gøre det alt for cheesy, men det er hvad det er"
        ),
    )
    app.config["INTRO_COMMENTS"] = [
        comment.strip()
        for comment in intro_comments_raw.split("||")
        if comment.strip()
    ]
    app.config["SIGNATURE_FILE"] = os.path.join(
        app.instance_path, "prom_kontrakt_signatur.json"
    )

    os.makedirs(app.instance_path, exist_ok=True)

    def load_signature() -> dict | None:
        signature_file = app.config["SIGNATURE_FILE"]
        if not os.path.exists(signature_file):
            return None

        with open(signature_file, "r", encoding="utf-8") as file:
            return json.load(file)

    def save_signature(name: str) -> None:
        payload = {
            "name": name,
            "signed_at": datetime.now(timezone.utc).isoformat(),
        }
        with open(app.config["SIGNATURE_FILE"], "w", encoding="utf-8") as file:
            json.dump(payload, file, ensure_ascii=False, indent=2)

    def create_qr_data(url: str) -> str:
        qr = qrcode.QRCode(box_size=8, border=2)
        qr.add_data(url)
        qr.make(fit=True)

        image = qr.make_image(fill_color="black", back_color="white")
        buffer = BytesIO()
        image.save(buffer, format="PNG")
        return base64.b64encode(buffer.getvalue()).decode("ascii")

    @app.get("/")
    def index() -> str:
        if load_signature():
            return redirect(url_for("signed"))
        return render_template("index.html", intro_comments=app.config["INTRO_COMMENTS"])

    @app.post("/unlock")
    def unlock() -> dict:
        session["agreed_all"] = True
        return {"ok": True}

    @app.post("/sign")
    def sign() -> str:
        signature = load_signature()
        if signature:
            flash("Kontrakten er allerede underskrevet en gang ❤️")
            return redirect(url_for("signed"))

        if not session.get("agreed_all"):
            flash("Du skal være enig i alle punkter, før kontrakten kan underskrives.")
            return redirect(url_for("index"))

        name = request.form.get("name", "").strip()
        if not name:
            flash("Skriv dit navn for at underskrive kontrakten.")
            return redirect(url_for("index"))

        if not name.casefold().startswith("freja"):
            flash("Underskriften er kun gyldig, hvis navnet starter med Freja.")
            return redirect(url_for("index"))

        save_signature(name)
        session.pop("agreed_all", None)
        return redirect(url_for("signed"))

    @app.get("/signed")
    def signed() -> str:
        signature = load_signature()
        if not signature:
            return redirect(url_for("index"))

        signed_at_raw = signature.get("signed_at", "")
        signed_at = signed_at_raw
        try:
            signed_at = (
                datetime.fromisoformat(signed_at_raw)
                .astimezone()
                .strftime("%d.%m.%Y kl. %H:%M")
            )
        except ValueError:
            pass

        location_url = app.config["PROM_LOCATION_URL"]
        qr_data = create_qr_data(location_url)

        return render_template(
            "signed.html",
            name=signature.get("name", "Ukendt"),
            signed_at=signed_at,
            location_url=location_url,
            qr_data=qr_data,
        )

    return app


app = create_app()

if __name__ == "__main__":
    app.run("0.0.0.0", 54321, debug=True)
