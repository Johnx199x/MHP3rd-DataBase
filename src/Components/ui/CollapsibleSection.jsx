import { useState, useEffect, useId } from 'react'
import { Link } from 'react-router-dom'
import { getMonsterImage } from '../../utils/imageHelper'
import './CollapsibleSection.css'

/**
 * Cabecera plegable usada por las filas de monstruo y misión.
 *
 * - `titleLink` convierte el título en un enlace (p. ej. a la ficha del
 *   monstruo); el clic en el enlace no pliega/despliega la sección.
 * - `useId()` da un id estable para `aria-controls` (antes se refería a un id
 *   inexistente y se colisionaba entre secciones).
 */
export const CollapsibleSection = ({
  title,
  label,
  titleLink,
  children,
  image,
  imgArr
}) => {
  const [imageSrc, setImageSrc] = useState(undefined)
  const [isCollapsed, setIsCollapsed] = useState(true)
  const sectionId = useId()
  const altLabel = label || (typeof title === 'string' ? title : 'section')

  useEffect(() => {
    image && getMonsterImage(image).then(setImageSrc)
  }, [image])

  const toggle = () => setIsCollapsed(!isCollapsed)

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      toggle()
    }
  }

  return (
    <>
      <div
        className='collapsible-header'
        role='button'
        tabIndex={0}
        aria-expanded={!isCollapsed}
        aria-controls={sectionId}
        onClick={toggle}
        onKeyDown={handleKeyDown}
      >
        {image && (
          <img
            className='collapseSection-image'
            src={imageSrc}
            alt={`${altLabel} icon`}
            loading='lazy'
            decoding='async'
          />
        )}
        {imgArr &&
          imgArr.map((ele, index) => (
            <img
              key={index}
              className='collapseSection-image'
              src={ele}
              alt={`${altLabel} target ${index + 1}`}
              loading='lazy'
              decoding='async'
            />
          ))}

        {titleLink ? (
          <Link
            className='collapseSection-title collapseSection-title-link'
            to={titleLink}
            onClick={(e) => e.stopPropagation()}
          >
            {title}
          </Link>
        ) : (
          <span className='collapseSection-title'>{title}</span>
        )}

        <span
          className={`collapseSection-arrow ${!isCollapsed ? 'rotate' : ''}`}
          aria-hidden='true'
        >
          &gt;
        </span>
      </div>

      {!isCollapsed && (
        <div id={sectionId} className='collapsible-content'>
          {children}
        </div>
      )}
    </>
  )
}
