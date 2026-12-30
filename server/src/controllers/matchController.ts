import type { Request, Response } from "express";
import type { MatchService } from "../services/matchService";
import {
  parseKey,
  parseShareId,
  parseBody,
  shareBody,
  uploadBody,
} from "../validation/requests";

// Reads each request, asks the service, and sends the answer. Express 5 passes
// a rejected promise on to the error handler by itself.

export const createMatchController = (matches: MatchService) => ({
  read: async (request: Request, response: Response) => {
    response.json(await matches.read(parseShareId(request.params.shareId)));
  },

  share: async (request: Request, response: Response) => {
    const { match } = parseBody(shareBody, request.body);
    const { created, revision } = await matches.share(
      parseShareId(request.params.shareId),
      parseKey(request.headers.authorization),
      match,
    );
    response.status(created ? 201 : 200).json({ revision });
  },

  upload: async (request: Request, response: Response) => {
    const upload = parseBody(uploadBody, request.body);
    response.json(
      await matches.upload(
        parseShareId(request.params.shareId),
        parseKey(request.headers.authorization),
        upload,
      ),
    );
  },

  remove: async (request: Request, response: Response) => {
    await matches.remove(
      parseShareId(request.params.shareId),
      parseKey(request.headers.authorization),
    );
    response.status(204).end();
  },
});

export type MatchController = ReturnType<typeof createMatchController>;
