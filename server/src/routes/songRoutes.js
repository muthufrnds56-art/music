import { Router } from "express";
import {
  addFavoriteHandler,
  getFavoritesHandler,
  recommendationsHandler,
  removeFavoriteHandler,
  searchSongsHandler,
  songsByLanguageHandler,
  trendingSongsHandler
} from "../controllers/songController.js";

const router = Router();

router.get("/search", searchSongsHandler);
router.get("/trending", trendingSongsHandler);
router.get("/recommendations", recommendationsHandler);
router.get("/language/:language", songsByLanguageHandler);
router.get("/favorites", getFavoritesHandler);
router.post("/favorites", addFavoriteHandler);
router.delete("/favorites/:externalId", removeFavoriteHandler);

export default router;
