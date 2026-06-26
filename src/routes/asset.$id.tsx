import { Navigate, useParams } from "react-router-dom";

// /asset/:id is an alias for /inventory/:id so deep-links work cleanly.
export function AssetDetailRoute() {
  const { id } = useParams();
  return <Navigate to={`/inventory/${id ?? ""}`} replace />;
}
