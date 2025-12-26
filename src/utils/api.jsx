export const FLICKR_URL =
    'https://api.flickr.com/services/rest/?method=flickr.photos.getRecent&per_page=20&page=1&api_key=6f102c62f41998d151e5a1b48713cf13&format=json&nojsoncallback=1&extras=url_s';

export const PLACEHOLDER_URL =
    'https://jsonplaceholder.typicode.com/photos?_limit=20';

export const fetchFlickrImages = async () => {
    const res = await fetch(FLICKR_URL);
    const json = await res.json();
    return json.photos.photo;
};

export const fetchPlaceholderImages = async () => {
    const res = await fetch(PLACEHOLDER_URL);
    return await res.json();
};
