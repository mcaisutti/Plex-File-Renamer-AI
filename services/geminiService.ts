import { GoogleGenAI, Type } from "@google/genai";
import type { RenameSuggestion } from '../types';

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

export async function getRenameSuggestions(paths: string[]): Promise<RenameSuggestion[]> {
    const prompt = `
    You are an AI file renaming assistant for Plex. Your goal is to provide highly accurate, Plex-compliant folder and file paths, along with metadata.

    For each relative file path provided, follow these steps:
    1.  **Analyze the path** to extract potential titles, years, season/episode numbers from both the folder names and the filename. Ignore junk text like '1080p', 'BluRay', release groups, or URLs.
    2.  **Research the media** using the extracted info to find the official title and release year.
    3.  **Identify Collections**: Analyze the entire list of files as a whole. If multiple movies are part of a known cinematic universe or series (like 'Harry Potter', 'Marvel Cinematic Universe'), determine a suitable collection name (e.g., "Harry Potter Collection"). This name must be consistent for all movies in that collection. If a movie is standalone, the collection should be null.
    4.  **Extract Core Metadata**:
        *   **mediaType**: 'Movie' or 'TV Show'.
        *   **title**: The official title.
        *   **year**: The release year.
        *   **season**: The season number (for TV Shows).
        *   **episode**: The episode number (for TV Shows).
        *   **collection**: The name of the movie collection, if applicable.
    5.  **Construct the new path** based on Plex's naming conventions. This new path should NOT include the file extension.
        *   **Movies**: "Title (YYYY)/Title (YYYY)". Example: "Inception (2010)/Inception (2010)".
        *   **TV Shows**: "Show Name/Season XX/Show Name - SXXEYY". The season number must be two digits (e.g., 01, 02). Example: "The Mandalorian/Season 01/The Mandalorian - S01E01".
        *   **IMPORTANT**: The "newProposedPathWithoutExt" itself must NOT include the collection name. The collection name, if identified, will be programmatically prepended to this path later. For example, for a Harry Potter movie, you should return "Harry Potter and the Sorcerer's Stone (2001)/Harry Potter and the Sorcerer's Stone (2001)" for the path, and "Harry Potter Collection" for the collection field separately.
    6.  **Handle failures**: If you cannot confidently identify the media, all metadata fields, including "newProposedPathWithoutExt", must be null.
    7.  **Output**: Provide the original path and all extracted metadata in the specified JSON format.

    Analyze the following list of file paths and provide the results.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `${prompt}\n\n${JSON.stringify(paths)}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              originalPath: {
                type: Type.STRING,
                description: "The original relative file path provided in the input.",
              },
              newProposedPathWithoutExt: {
                type: Type.STRING,
                description: "The new Plex-compliant folder and file path, without the extension. Should be null if unable to determine.",
                nullable: true,
              },
              mediaType: {
                type: Type.STRING,
                description: "The type of media, either 'Movie' or 'TV Show'. Null if unknown.",
                nullable: true,
              },
              title: {
                type: Type.STRING,
                description: "The official title of the media. Null if unknown.",
                nullable: true,
              },
              year: {
                type: Type.INTEGER,
                description: "The release year of the media. Null if unknown.",
                nullable: true,
              },
              season: {
                type: Type.INTEGER,
                description: "The season number for a TV Show. Null for movies or if unknown.",
                nullable: true,
              },
              episode: {
                type: Type.INTEGER,
                description: "The episode number for a TV Show. Null for movies or if unknown.",
                nullable: true,
              },
              collection: {
                type: Type.STRING,
                description: "The name of the movie collection or series, if applicable (e.g., 'Harry Potter Collection'). Null if not part of a collection.",
                nullable: true,
              },
            },
            required: ["originalPath", "newProposedPathWithoutExt", "mediaType", "title", "year", "season", "episode", "collection"],
          },
        },
      },
    });

    const jsonText = response.text;
    const suggestions: RenameSuggestion[] = JSON.parse(jsonText);
    
    // Ensure the output matches the input length and order, just in case.
    const orderedSuggestions: RenameSuggestion[] = paths.map(original => {
        const found = suggestions.find(s => s.originalPath === original);
        return found || { 
            originalPath: original, 
            newProposedPathWithoutExt: null,
            mediaType: null,
            title: null,
            year: null,
            season: null,
            episode: null,
            collection: null
        };
    });

    return orderedSuggestions;

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to process file paths with the AI model.");
  }
}