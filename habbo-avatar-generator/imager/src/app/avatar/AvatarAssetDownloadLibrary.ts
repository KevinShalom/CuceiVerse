import { IAssetManager } from '../../core';

export class AvatarAssetDownloadLibrary
{
    private static NOT_LOADED: number = 0;
    private static LOADING: number = 1;
    private static LOADED: number = 2;

    private _state: number;
    private _libraryName: string;
    private _revision: string;
    private _downloadUrl: string;
    private _assets: IAssetManager;
    private _loading: Promise<boolean> = null;

    constructor(id: string, revision: string, assets: IAssetManager, assetUrl: string)
    {
        this._state = AvatarAssetDownloadLibrary.NOT_LOADED;
        this._libraryName = id;
        this._revision = revision;
        this._downloadUrl = assetUrl;
        this._assets = assets;

        this._downloadUrl = this._downloadUrl.replace(/%libname%/gi, this._libraryName);
        this._downloadUrl = this._downloadUrl.replace(/%revision%/gi, this._revision);

        this.checkIfAssetLoaded();
    }

    private checkIfAssetLoaded(): boolean
    {
        if(this._state === AvatarAssetDownloadLibrary.LOADED) return true;

        const asset = this._assets.getCollection(this._libraryName);

        if(asset)
        {
            this._state = AvatarAssetDownloadLibrary.LOADED;

            return true;
        }

        return false;
    }

    /**
     * Varias imagenes pueden pedir la misma prenda a la vez: todas esperan la
     * misma carga. Antes la segunda seguia de largo y se dibujaba sin ropa.
     */
    public downloadAsset(): Promise<boolean>
    {
        if(!this._assets) return Promise.resolve(false);

        if(this.checkIfAssetLoaded()) return Promise.resolve(true);

        if(!this._loading)
        {
            this._state = AvatarAssetDownloadLibrary.LOADING;

            this._loading = this._assets.downloadAsset(this._downloadUrl)
                .then(success =>
                {
                    this._state = success ? AvatarAssetDownloadLibrary.LOADED : AvatarAssetDownloadLibrary.NOT_LOADED;

                    return success;
                })
                .finally(() =>
                {
                    this._loading = null;
                });
        }

        return this._loading;
    }

    public get libraryName(): string
    {
        return this._libraryName;
    }

    public get isLoaded(): boolean
    {
        return (this._state === AvatarAssetDownloadLibrary.LOADED);
    }
}
