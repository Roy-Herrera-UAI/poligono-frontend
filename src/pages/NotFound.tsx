import { Link } from "react-router-dom";

const NotFound = () => {
  return (
    <section className="message">
      <h1>No encontramos esa página</h1>
      <Link to="/">Volver al catálogo</Link>
    </section>
  );
};

export default NotFound;
