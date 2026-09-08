import mongoose from "mongoose";

const favoriteSongSchema = new mongoose.Schema(
  {
    clientId: { type: String, required: true, index: true },
    externalId: { type: String, required: true },
    title: { type: String, required: true },
    artist: { type: String, required: true },
    artistId: String,
    album: String,
    albumId: String,
    artworkUrl: String,
    audioUrl: String,
    language: String,
    genre: String,
    duration: Number,
    source: String,
    sourceUrl: String,
    licenseUrl: String,
    tags: [String],
    previewOnly: Boolean,
    courtesy: String
  },
  { timestamps: true }
);

favoriteSongSchema.index({ clientId: 1, externalId: 1 }, { unique: true });

export const FavoriteSong = mongoose.model("FavoriteSong", favoriteSongSchema);