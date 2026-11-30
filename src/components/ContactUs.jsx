import { useState } from "react";
import axios from "axios";
import Navbar from "./Navbar";
import Footer from "./Footer";
import "./ContactUs.css";

function ContactUs() {
    const [emailAppMessage, setEmailAppMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (event) => {
        event.preventDefault();

        const form = event.currentTarget;
        const formData = new FormData(form);

        const data = {
            name: formData.get("name"),
            email: formData.get("email"),
            topic: formData.get("topic"),
            message: formData.get("message"),
        };

        try {
            setLoading(true);
            setEmailAppMessage("");

            const response = await axios.post(
                "http://localhost:5000/api/contact",
                data
            );

            setEmailAppMessage(
                response.data.message || "Message sent successfully!"
            );

            form.reset();

        } catch (error) {
            console.error("Contact form error:", error);

            setEmailAppMessage(
                error.response?.data?.message ||
                "Unable to send message. Please try again."
            );

        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="gym-homepage contact-page">
            <Navbar />

            <main>
                <section className="contact-hero">
                    <div className="contact-hero-content">
                        <span className="contact-eyebrow">
                            GYM SITE / CONTACT
                        </span>

                        <h1>Let’s get you moving.</h1>

                        <p>
                            Questions about membership, coaching, or your
                            first visit? Talk to our team.
                        </p>
                    </div>
                </section>

                <section
                    className="contact-content"
                    aria-labelledby="contact-heading"
                >
                    <div className="contact-details">
                        <span className="contact-section-label">
                            COME BY OR SAY HELLO
                        </span>

                        <h2 id="contact-heading">
                            A stronger routine starts with a conversation.
                        </h2>

                        <p className="contact-intro">
                            Drop in for a tour or send us a note.
                            We’ll help you find the right place to start.
                        </p>

                        <div className="contact-detail-list">
                            <div className="contact-detail">
                                <span className="contact-detail-label">
                                    VISIT
                                </span>

                                <a
                                    href="https://maps.google.com/?q=245+Power+St,+Fit+City"
                                    target="_blank"
                                    rel="noreferrer"
                                >
                                    city, state, 12345
                                </a>
                            </div>

                            <div className="contact-detail">
                                <span className="contact-detail-label">
                                    CALL
                                </span>

                                <a href="tel:+1234567890">
                                    +91 123 456 7890
                                </a>
                            </div>

                            <div className="contact-detail">
                                <span className="contact-detail-label">
                                    EMAIL
                                </span>

                                <a href="mailto:hello@gymsite.com">
                                    hello@gymsite.com
                                </a>
                            </div>
                        </div>
                    </div>

                    <form
                        className="contact-form"
                        onSubmit={handleSubmit}
                    >
                        <div className="contact-form-heading">
                            <span className="contact-section-label">
                                SEND A MESSAGE
                            </span>

                            <h2>What can we help with?</h2>
                        </div>

                        <div className="contact-form-row">
                            <div className="contact-field">
                                <label htmlFor="contact-name">
                                    Your name
                                </label>

                                <input
                                    id="contact-name"
                                    name="name"
                                    type="text"
                                    autoComplete="name"
                                    placeholder="Full name"
                                    required
                                />
                            </div>

                            <div className="contact-field">
                                <label htmlFor="contact-email">
                                    Email address
                                </label>

                                <input
                                    id="contact-email"
                                    name="email"
                                    type="email"
                                    autoComplete="email"
                                    placeholder="you@example.com"
                                    required
                                />
                            </div>
                        </div>

                        <div className="contact-field">
                            <label htmlFor="contact-topic">
                                What’s it about?
                            </label>

                            <select
                                id="contact-topic"
                                name="topic"
                                defaultValue="Membership"
                            >
                                <option>Membership</option>
                                <option>Personal training</option>
                                <option>Visit the gym</option>
                                <option>Something else</option>
                            </select>
                        </div>

                        <div className="contact-field">
                            <label htmlFor="contact-message">
                                Your message
                            </label>

                            <textarea
                                id="contact-message"
                                name="message"
                                rows="5"
                                placeholder="Tell us a little about what you’re looking for..."
                                required
                            />
                        </div>

                        <button
                            className="contact-submit"
                            type="submit"
                            disabled={loading}
                        >
                            {loading ? "Sending..." : "Send Message"}

                            {!loading && (
                                <span aria-hidden="true">↗</span>
                            )}
                        </button>

                        <p
                            className="contact-form-note"
                            aria-live="polite"
                        >
                            {emailAppMessage ||
                                "Your message will be sent directly to our email."}
                        </p>
                    </form>
                </section>
            </main>

            <Footer />
        </div>
    );
}

export default ContactUs;