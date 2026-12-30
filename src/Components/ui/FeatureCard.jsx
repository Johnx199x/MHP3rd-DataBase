import './FeatureCard.css'
import { getOtherImage } from '../../utils/imageHelper'
import {useState,useEffect} from 'react'

export const FeatureCard = ({ title, children, icon, classNameCard, classNameDesc }) => {
  const [imageSrc , setImageSrc] = useState(undefined);

  useEffect(()=>{
    icon && getOtherImage(icon).then(setImageSrc);
  },[icon])

  return (
    
      <div className={`feature-card ${classNameCard ? classNameCard : ''}`}>
        {icon && (
          <div className='feature-card-icon'>
            <img src={imageSrc} alt={`${icon}-icon`} loading="lazy" ></img>
          </div>
        )}
        {title&&<h2 className='feature-card-title'>{title}</h2>}
        <div className={`feature-card-description ${classNameDesc? classNameDesc : ''}`}>
            {children}
        </div>
      </div>
  )
}
