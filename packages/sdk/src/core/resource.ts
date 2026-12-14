// File generated from our OpenAPI spec by Stainless. See CONTRIBUTING.md for details.

import type { Dolphin } from "../client";

export abstract class APIResource {
	protected _client: Dolphin;

	constructor(client: Dolphin) {
		this._client = client;
	}
}
