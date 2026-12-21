// The sign-in hero: what Shikhi does, next to a photo of a student at work.
import { Award, CalendarCheck, PenLine } from 'lucide-react'
import logo from '../assets/logo.svg'
import Img from './Img.jsx'
import { photos } from '../utils/data.js'

export default function HeroBoard() {
  return (
    <section className="signin-hero" aria-labelledby="hero-title">
      <a href="#" className="brand"><img src={logo} alt="" width="32" height="32" /><span>Shikhi <small>শিখি</small></span></a>
      <p className="hero-title" id="hero-title">Learn it. Sit the exam. <span className="gold">Prove it.</span></p>
      <p className="hero-lede">Chapter courses from real teachers, board-style exams marked by people, and a record companies can check.</p>
      <ul className="hero-points">
        <li><PenLine size={16} aria-hidden="true" /> CQ marked by teachers</li>
        <li><CalendarCheck size={16} aria-hidden="true" /> Exams at a centre near you</li>
        <li><Award size={16} aria-hidden="true" /> Proof for jobs</li>
      </ul>
      {/* Exact UN SDG targets (indicators 4.4.1, 8.5.2, 4.1.1). 8.6 left out: its deadline was 2020. */}
      <div className="hero-sdg">
        <p>UN Sustainable Development Goals</p>
        <ul>
          <li>Target 4.4: skills for jobs</li>
          <li>Target 8.5: decent work for young people</li>
          <li>Target 4.1: school that leads to learning</li>
        </ul>
      </div>
      <Img src={photos.writing} alt="A student writing in her notebook at a table" className="hero-photo" />
    </section>
  )
}
