import { defineStore } from "pinia";
import { useMediaQuery } from "@vueuse/core";

import { type filterTag, type mediaRecord } from "../utils/types";
import { backendAPIRoutes } from "../utils/media";

export const useMediaStore = defineStore("media", {
  state: () => {
    return {
      count: 0,

      loading: false,

      records: [] as mediaRecord[], // Records from the database

      searchString: "", // Filter string from SearchBar

      filterTag: "All" as filterTag,

      isMobile: useMediaQuery("(max-width: 600px)"),
    };
  },
  getters: {
    filtered: (state) => {
      const q = state.searchString.trim().toLowerCase();

      return state.records.filter((record) => {
        console.log(record);
        return record.media.title.toLowerCase().includes(q) || record.media.originalTitle.toLowerCase().includes(q);
      });
    },
    /**
     * Ids of history entries that aren't the first time their title was finished.
     * Needs every record loaded; see "firstViewing from the backend" in documentation/BACKLOG.md.
     */
    rewatchIds: (state) => {
      const first = new Map<string, mediaRecord>();
      for (const record of state.records) {
        const current = first.get(record.mediaId);
        if (!current || record.finished < current.finished) first.set(record.mediaId, record);
      }
      return new Set(state.records.filter((r) => first.get(r.mediaId) !== r).map((r) => r.id));
    },
  },
  actions: {
    increments() {
      this.count++;
    },
    async load() {
      // TODO
      // Here I need to cll the api to get the basic information that is required

      this.loading = true;
      // this.error = null

      try {
        this.records = await backendAPIRoutes().fetchMedia();
      } catch (e) {
        // this.error = e
        console.log(e);
      } finally {
        this.loading = false;
      }
    },
  },
});
