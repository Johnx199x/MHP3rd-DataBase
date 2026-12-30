import { useEffect, useRef, useState } from 'react'
import './ImageModal.css'

/**
 * Visor de imagen a pantalla completa.
 *
 * Accesibilidad: la miniatura es un `<button>` real (antes era un `<img>`
 * con `onClick`, inalcanzable con teclado), el diálogo tiene `role="dialog"`
 * + `aria-modal`, al abrirse mueve el foco al botón de cerrar, `Escape`
 * cierra desde cualquier punto (antes el listener colgaba del overlay y solo
 * funcionaba con el foco encima) y al cerrar devuelve el foco a la miniatura.
 */
export const ImageModal = ({ src, alt, className = "", style = {} }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const thumbRef = useRef(null);
    const closeRef = useRef(null);

    const openModal = () => setIsModalOpen(true);
    const closeModal = () => setIsModalOpen(false);

    useEffect(() => {
        if (!isModalOpen) return;

        closeRef.current?.focus();

        const handleKeyDown = (e) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isModalOpen]);

    const handleClose = () => {
        closeModal();
        // Devuelve el foco a la miniatura que abrió el visor.
        thumbRef.current?.focus();
    };

    return (
        <>
            <button
                type="button"
                ref={thumbRef}
                className="image-modal-thumb"
                onClick={openModal}
                aria-label={`Open larger image: ${alt}`}
            >
                <img
                    src={src}
                    alt={alt}
                    className={className}
                    style={style}
                    loading="lazy"
                />
            </button>

            {isModalOpen && (
                <div
                    className="image-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-label={alt}
                    onClick={handleClose}
                >
                    <div
                        className="image-modal-content"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            ref={closeRef}
                            type="button"
                            className="image-modal-close"
                            onClick={handleClose}
                            aria-label="Close image viewer"
                        >
                            ×
                        </button>
                        <img
                            src={src}
                            alt={alt}
                            className="image-modal-img"
                        />
                    </div>
                </div>
            )}
        </>
    );
};
