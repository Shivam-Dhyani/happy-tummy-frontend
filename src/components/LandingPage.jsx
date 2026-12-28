/* eslint-disable react/prop-types */
import { useState } from "react";
import ArrowForwardRounded from "@mui/icons-material/ArrowForwardRounded";
import RestaurantRounded from "@mui/icons-material/RestaurantRounded";
import CalendarMonthRounded from "@mui/icons-material/CalendarMonthRounded";
import ChecklistRounded from "@mui/icons-material/ChecklistRounded";
import GroupsRounded from "@mui/icons-material/GroupsRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import Mascot from "../assets/happy_tummy_mascot.webp";
import "./LandingPage.css";

const meals = [
  { label: "Full tiffin", price: "₹100", note: "A complete meal" },
  { label: "Half tiffin", price: "₹70", note: "Something lighter" },
  { label: "Only sabji", price: "Menu price", note: "Just the sabji" },
];

const LandingPage = ({ onDemo, onLogin, onRegister }) => {
  const [selectedMeal, setSelectedMeal] = useState(0);
  return (
    <main className="ht-landing">
      <section className="ht-hero ht-shell" aria-labelledby="hero-title">
        <div className="ht-hero-copy">
          <span className="ht-eyebrow"><span className="ht-dot"/> Your tiffin, simplified.</span>
          <h1 id="hero-title">Your tiffin.<br/><em>Sorted.</em></h1>
          <p>Plan tomorrow’s lunch, manage your team’s tiffins and track expenses — all from one happy little space.</p>
          <div className="ht-actions">
            <button className="ht-button ht-primary" onClick={() => onDemo("Employee")}>Try the demo <ArrowForwardRounded /></button>
            <button className="ht-button ht-secondary" onClick={onLogin}><LockRounded fontSize="small"/> Workspace login</button>
            <button className="ht-text-button" onClick={onRegister}>Create company workspace <ArrowForwardRounded fontSize="small"/></button>
          </div>
          <div className="ht-trust"><CheckCircleRounded fontSize="small"/> No account needed for the demo · Sample data only</div>
        </div>
        <div className="ht-stage" aria-label="Interactive example of tiffin selection">
          <div className="ht-stage-glow" aria-hidden="true"/>
          <div className="ht-orbit ht-orbit-one" aria-hidden="true"/>
          <div className="ht-orbit ht-orbit-two" aria-hidden="true"/>
          <span className="ht-spark ht-spark-a" aria-hidden="true">✦</span><span className="ht-spark ht-spark-b" aria-hidden="true">✧</span>
          <div className="ht-mascot"><img src={Mascot} alt="Happy Tummy smiling tiffin mascot" width="1024" height="1024"/></div>
          <div className="ht-preview">
            <div className="ht-preview-head"><span className="ht-icon"><RestaurantRounded/></span><div><strong>Choose your tiffin</strong><small>Try an example</small></div><span className="ht-status">Menu</span></div>
            <div className="ht-meals">
              {meals.map((meal, index) => (
                <button key={meal.label} className={`ht-meal ${selectedMeal === index ? "is-selected" : ""}`} aria-pressed={selectedMeal === index} onClick={() => setSelectedMeal(index)}>
                  <strong>{meal.label}</strong><small>{meal.note}</small><b>{meal.price}</b>
                </button>
              ))}
            </div>
            <div className="ht-preview-foot"><div><small>Selected meal</small><strong key={selectedMeal} className="ht-price">{meals[selectedMeal].price}</strong></div><button className="ht-button ht-primary" onClick={() => onDemo("Employee")}>Explore ordering <ArrowForwardRounded fontSize="small"/></button></div>
          </div>
        </div>
      </section>
      <section className="ht-roles" id="explore" aria-labelledby="roles-title">
        <div className="ht-shell">
          <div className="ht-section-title"><span className="ht-eyebrow">Two ways to use Happy Tummy</span><h2 id="roles-title">One workspace.<br/><em>Everyone at the table.</em></h2></div>
          <div className="ht-role-grid">
            <article className="ht-role-card">
              <div className="ht-role-icon ht-role-employee"><RestaurantRounded/></div>
              <h3>For employees</h3><p>Choose a meal for the day, see what’s cooking and place your tiffin order in a few taps.</p>
              <button className="ht-text-button" onClick={() => onDemo("Employee")}>Explore employee demo <ArrowForwardRounded/></button>
            </article>
            <article className="ht-role-card">
              <div className="ht-role-icon ht-role-manager"><GroupsRounded/></div>
              <h3>For managers</h3><p>Set the menu, coordinate employees, see daily orders and calculate monthly tiffin expenses.</p>
              <button className="ht-text-button" onClick={() => onDemo("Manager")}>Explore manager demo <ArrowForwardRounded/></button>
            </article>
          </div>
        </div>
      </section>
      <section className="ht-shell ht-steps" aria-labelledby="steps-title">
        <div className="ht-section-title"><h2 id="steps-title">From menu to meal.</h2></div>
        <div className="ht-step-grid">
          <article><CalendarMonthRounded/><h3>Set the menu</h3><p>Pick the date and available sabjis.</p></article>
          <article><RestaurantRounded/><h3>Choose your meal</h3><p>Select full, half or only sabji.</p></article>
          <article><ChecklistRounded/><h3>Track every order</h3><p>Review daily orders and monthly totals.</p></article>
        </div>
      </section>
      <footer className="ht-footer"><div className="ht-shell ht-footer-inner"><div><strong>Happy Tummy</strong><p>Made for easier everyday lunches.</p></div><a href="https://forms.gle/qBZ73HZc8wCHn9KRA" target="_blank" rel="noopener noreferrer">Share feedback <ArrowForwardRounded fontSize="small"/></a></div></footer>
    </main>
  );
};

export default LandingPage;
