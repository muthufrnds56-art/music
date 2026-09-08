import {
  getRecommendations,
  getSongsByLanguage,
  getTrendingSongs,
  searchSongs
} from "../services/musicApiService.js";
import { FavoriteSong } from "../models/favoriteSong.js";

function getPagination(req) {
  const limit = Math.min(Number(req.query.limit) || 24, 50);
  const offset = Math.max(Number(req.query.offset) || 0, 0);
  return { limit, offset };
}

export async function searchSongsHandler(req, res, next) {
  try {
    const query = String(req.query.q || "").trim();

    if (!query) {
      return res.status(400).json({ message: "Search query is required" });
    }

    const songs = await searchSongs(query, {
      ...getPagination(req),
      language: req.query.language
    });

    res.json({ query, count: songs.length, songs });
  } catch (error) {
    next(error);
  }
}

export async function trendingSongsHandler(req, res, next) {
  try {
    const songs = await getTrendingSongs(getPagination(req));
    res.json({ count: songs.length, songs });
  } catch (error) {
    next(error);
  }
}

export async function songsByLanguageHandler(req, res, next) {
  try {
    const songs = await getSongsByLanguage(req.params.language, getPagination(req));
    res.json({ language: req.params.language, count: songs.length, songs });
  } catch (error) {
    next(error);
  }
}

export async function recommendationsHandler(req, res, next) {
  try {
    const songs = await getRecommendations({
      ...getPagination(req),
      language: req.query.language,
      genre: req.query.genre
    });

    res.json({ count: songs.length, songs });
  } catch (error) {
    next(error);
  }
}

export async function getFavoritesHandler(req, res, next) {
  try {
    const favorites = await FavoriteSong.find({ clientId: req.query.clientId })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ favorites });
  } catch (error) {
    next(error);
  }
}

export async function addFavoriteHandler(req, res, next) {
  try {
    const favorite = await FavoriteSong.findOneAndUpdate(
      { clientId: req.body.clientId, externalId: req.body.externalId },
      { ...req.body },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    ).lean();

    res.status(201).json({ favorite });
  } catch (error) {
    next(error);
  }
}

export async function removeFavoriteHandler(req, res, next) {
  try {
    await FavoriteSong.deleteOne({ clientId: req.query.clientId, externalId: req.params.externalId });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
}
