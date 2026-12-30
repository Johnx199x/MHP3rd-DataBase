import { MonsterInfo } from './MonsterInfo';
import './MonsterList.css'

export const MonsterList = ({ monsters }) => {
    

    return (
        <ul className='monster-list'>
            {monsters.map((monster, index) => (
                /* Sin margin inline: el espaciado vive en MonsterList.css para
                   que sea responsivo y no compita con la cascada. */
                <li key={monster.id || index} className='search-item'>
                    
                    <MonsterInfo 
                        name={monster.name} 
                        slug={monster.slug}
                        img={monster.image}
                        type={monster.type}
                        info={monster.info} 
                        danger={monster.danger}
                        isLarge={monster.isLarge}
                        element={monster.element}
                        weakness={monster.weakness}
                        ailments={monster.ailments}
                        {...(monster.isLarge && {
                            huntTips: monster.huntTips
                        })}
                        dropsLowRank={monster.dropsLowRank}
                        dropsHighRank={monster.dropsHighRank}
                    />
                </li>

            ))}
        </ul>
    );
};
