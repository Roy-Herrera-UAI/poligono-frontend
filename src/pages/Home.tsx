import { useEffect } from "react";
import AssetCard from "../components/AssetCard";
import { useAppDispatch, useAppSelector } from "../store";
import { fetchPublicAssets } from "../store/assetsSlice";

const Home = () => {
  const dispatch = useAppDispatch();
  const { items, status, error } = useAppSelector((state) => state.assets.publicList);

  useEffect(() => {
    dispatch(fetchPublicAssets());
  }, [dispatch]);

  return (
    <>
      <div className="page-header">
        <h1>Catálogo de modelos 3D</h1>
      </div>

      {status === "loading" && <p className="muted">Cargando modelos...</p>}

      {status === "error" && (
        <div className="message">
          <p className="alert" role="alert">
            {error}
          </p>
          <button className="button" onClick={() => dispatch(fetchPublicAssets())}>
            Reintentar
          </button>
        </div>
      )}

      {status === "ready" && items.length === 0 && (
        <p className="muted">Todavía no hay modelos publicados.</p>
      )}

      {status === "ready" && (
        <div className="cards">
          {items.map((asset) => (
            <AssetCard key={asset._id} asset={asset} />
          ))}
        </div>
      )}
    </>
  );
};

export default Home;
