import React, { useEffect, useState } from "react";
import "./Card.css";

function Card({ icono, title, valor, description, featured = false, style }) {
    const numero = typeof valor === "number"
        ? valor
        : typeof valor === "string" && valor.trim() !== ""
          ? Number(valor)
          : Number.NaN;
    const esEntero = Number.isInteger(numero);
    const [valorAnimado, setValorAnimado] = useState(esEntero ? 0 : valor);

    useEffect(() => {
        if (!esEntero) {
            setValorAnimado(valor);
            return undefined;
        }

        const prefiereMenosMovimiento =
            window.matchMedia &&
            window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (prefiereMenosMovimiento || typeof window.requestAnimationFrame !== "function") {
            setValorAnimado(numero);
            return undefined;
        }

        let frame;
        const inicio = performance.now();
        const contar = (ahora) => {
            const progreso = Math.min((ahora - inicio) / 900, 1);
            setValorAnimado(Math.round(numero * progreso));
            if (progreso < 1) frame = requestAnimationFrame(contar);
        };

        frame = requestAnimationFrame(contar);
        return () => window.cancelAnimationFrame(frame);
    }, [esEntero, numero, valor]);

    return (
        <div
            className={"card panel-cristal" + (featured ? " card-featured" : "")}
            style={style}
        >
            <div className="card-icon">{icono}</div>
            <div className="card-body">
                <h2 className="card-title">{title}</h2>
                <p className="card-valor">{esEntero ? valorAnimado : valor}</p>
                <p className="card-description">{description}</p>
            </div>
        </div>
    );
}

export default Card;