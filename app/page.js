import AvatarStage from '../components/AvatarStage';
import Header from '../components/Header';
import Hero from '../components/Hero';
import About from '../components/About';
import Services from '../components/Services';
import Work from '../components/Work';
import Expertise from '../components/Expertise';
import Process from '../components/Process';
import Why from '../components/Why';
import Contact from '../components/Contact';
import Footer from '../components/Footer';
import Motion from '../components/Motion';

export default function Home() {
  return (
    <>
      <a className="skip" href="#about">Skip to content</a>
      <AvatarStage />
      <Header />
      <main>
        <Hero />
        <About />
        <Services />
        <Work />
        <Expertise />
        <Process />
        <Why />
        <Contact />
      </main>
      <Footer />
      <Motion />
    </>
  );
}
