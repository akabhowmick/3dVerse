import { useParams } from "react-router-dom";
import { SingleProduct } from "../../Components/SingleProduct/SingleProduct";
import { findProduct } from "../../utils/Products";
import { NotFoundPage } from "../NotFoundPage/NotFoundPage";

// ! need to call this
export const ProductDescriptionPage = () => {
  const { productId } = useParams();
  const product = findProduct(parseInt(productId!, 10));
  return <>{product ? <SingleProduct product={product} displayType="" /> : <NotFoundPage />}</>;
};


