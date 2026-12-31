import './HomePage.css'
import zinogre from '../Assets/img/MHWI-Render_Zinogre.webp'
import { FeatureCard } from '../Components/ui/FeatureCard'
import { NavLink } from 'react-router-dom'

export default function HomePage () {
  return (
    <div className='feature-cards'>
      {/* Sobre la línea de flotación: sin loading="lazy" (retrasaría el LCP)
          y con fetchpriority alto para que el navegador la priorice.
          width/height reales (1000x592) reservan espacio y evitan CLS. */}
      <img
        className='home-img'
        src={zinogre}
        alt='Zinogre, a fanged wyvern monster from Monster Hunter Portable 3rd'
        width='1000'
        height='592'
        fetchPriority='high'
        decoding='async'
      />
      
      <FeatureCard title={'Your quick guide to hunting monsters'}>
        <p>
          Welcome to the MHP3rd Database! Here you'll find everything you need
          to become the ultimate hunter. Explore detailed information about
          monsters, items, quests, locations, and more.
        </p>
      </FeatureCard>

      <NavLink to="/monsters" className={'nav-link-custom'}>
        <FeatureCard title={'Monsters Section'} icon={'Book-White.webp'}>
          <span className='home-tags'>Hunter Notes:</span> Detailed observations
          from experienced hunters.
          <br />
          <span className='home-tags'>Weaknesses:</span> Elemental and physical
          weaknesses for each monster.
          <br />
          <span className='home-tags'>Monster Element:</span> The elemental
          attributes of each monster.
          <br />
          <span className='home-tags'>Hunt Tips:</span> Strategies to take down
          monsters efficiently.
          <br />
          <span className='home-tags'>Loot & Drop Rates:</span> Rewards and drop
          rates for each monster.
          <br />
        </FeatureCard> 
      </NavLink>
      
      <NavLink to="/items" className={'nav-link-custom'}>
        <FeatureCard title={'Items Section'} icon={'Chest.webp'}>
          <span className='home-tags'>Item List:</span> Every material carved or
          rewarded by monsters.
          <br />
          <span className='home-tags'>Sources:</span> Which monster drops it, in
          which rank and at what rate.
          <br />
          <span className='home-tags'>Filters:</span> Search by name, rank or
          source monster.
        </FeatureCard>
      </NavLink>

      <NavLink to="/quests" className={'nav-link-custom'}>
        <FeatureCard title={'Quests Section'} icon={'Ticket-White.webp'}>
          <span className='home-tags'>Quest List:</span> All 129 Village and
          Guild quests with objectives.
          <br />
          <span className='home-tags'>Rewards:</span> What you can earn from each
          quest.
          <br />
          <span className='home-tags'>Filters:</span> Location, key quests and
          sorting by reward or name.
          <br />
          <span className='home-tags'>Quest Log:</span> Mark quests completed
          and track your progress.
          <br />
        </FeatureCard>
      </NavLink>

      <NavLink to="/locations" className={'nav-link-custom'}>
        <FeatureCard title={'Location Section'} icon={'Map_Icon.png'}>
          <span className='home-tags'>Hunting Grounds:</span> Every map derived
          from the quest database.
          <br />
          <span className='home-tags'>Quests:</span> Which quests take place in
          each location.
          <br />
          <span className='home-tags'>Target Monsters:</span> Which monsters you
          hunt in every area.
          <br />
        </FeatureCard>
      </NavLink>

      <NavLink to="/about" className={'nav-link-custom'}>
        <FeatureCard
          title={'About Section'}
          icon={'Question_Mark_Icon_Orange.png'}
        >
          <span className='home-tags'>Project Description:</span> Why this
          database was created.
          <br />
          <span className='home-tags'>About Me:</span> Learn about the creator.
          <br />
          <span className='home-tags'>Acknowledgments:</span> Special thanks to
          the Monster Hunter community and resources for their support in making
          this project possible.
          <br />
          <span className='home-tags'>Contact:</span> How to get in touch.
          <br />
        </FeatureCard>
      </NavLink>
    </div>
  )
}