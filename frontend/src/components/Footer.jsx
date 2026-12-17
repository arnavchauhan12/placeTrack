function Footer() {
    return (
        <footer className="footer">
            <h3>PlaceTrack</h3>

            <p>
                Helping students make informed career decisions.
            </p>

            <p>
                © {new Date().getFullYear()} PlaceTrack
            </p>
        </footer>
    );
}

export default Footer;