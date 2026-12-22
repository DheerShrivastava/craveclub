import React,{useState} from 'react'
import hands from './workshop/hands.webp'
import whisk from './workshop/whisk.webp'
import ingredients from './workshop/ingredients.webp'
import brownies from './workshop/brownies.webp'
import cake from './workshop/cake.webp'
import icing from './workshop/icing.webp'
import './workshop.css'

const gallery=[
 ['Brownies','Reindeer brownies',brownies,'Chocolate frosting, pretzel antlers and a tiny red nose.','DgiKPNyoEw3'],
 ['Cakes','Chocolate cake',cake,'A chocolate cake finished with a generous layer of chocolate shavings.','DgaMFvwKzwk'],
 ['Decorating','Colour mixing',icing,'A rainbow of piping bags ready for the finishing touches.','DgPWbrbNeDr']
]
const contact='https://wa.me/919153952952?text='+encodeURIComponent('Hi Ishika! I’d like to know more about your baking workshop.')

export default function Workshop(){
 const [selected,select]=useState(0)
 const [,name,photo,caption,reel]=gallery[selected]
 return <main className="ws">
  <div className="wsHero">
   <img src={hands} alt="Four hands holding freshly decorated reindeer brownies"/>
   <b>CraveClub Workshops<br/>Mumbai, India</b>
   <svg viewBox="0 0 525 90" aria-hidden="true">
    <path id="wsWave" d="M-6 63 Q125 9 262 48 T537 37" fill="none"/>
    <use href="#wsWave" stroke="currentColor" strokeWidth="41"/>
    <text><textPath href="#wsWave" dy="8" startOffset="-2%"><tspan dy="8">Bake together ✳ Bake together ✳ Bake together ✳</tspan></textPath></text>
   </svg>
  </div>
  <section className="wsIntro">
   <small>Baking workshops with Ishika</small>
   <h1>Get your hands<br/>in the dough.<br/>Bake something<br/>you love.</h1>
   <h3>Join us in the CraveClub kitchen</h3>
   <p>Curious about that gooey cookie centre or how to pipe a brownie just right? Tell Ishika what you’d love to bake and ask about the next workshop in Mumbai.</p>
   <a className="wsLink" href={contact}>Enquiry ↗</a>
  </section>
  <section className="wsStory">
   <div><h2>See how<br/>we bring<br/>a batch<br/>to life.</h2>
    <p>From the first whisk to the last swirl of frosting, take a peek behind the scenes with Ishika.</p>
    <a className="wsLink" href="https://www.instagram.com/stories/highlights/18089594647963661/" target="_blank" rel="noreferrer">Workshop stories ↗</a>
   </div>
   <div className="wsGrid">
    <img src={whisk} alt="Mixing batter by hand"/>
    <img src={ingredients} alt="Ingredients ready to bake"/>
    <img src={cake} alt="A finished cake in the bakery"/>
    <img src={icing} alt="Colourful piping bags"/>
   </div>
  </section>
  <section className="wsWork">
   <div><h2>Our bakes</h2>{gallery.map(([label],i)=><button key={label} aria-pressed={i===selected} onClick={()=>select(i)}>{label}</button>)}</div>
   <article aria-live="polite">
    <img src={photo} alt={name}/>
    <div><small>From the kitchen</small><h2>{name}</h2><p>{caption}</p>
    <a className="wsLink" href={'https://www.instagram.com/reel/'+reel+'/'} target="_blank" rel="noreferrer">Watch reel ↗</a></div>
   </article>
  </section>
  <div className="wsEnd"><a href="#menu">Back to menu ←</a><a href="https://www.instagram.com/craveclub_byishika/">@craveclub_byishika ↗</a></div>
 </main>
}
