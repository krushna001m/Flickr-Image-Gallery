import React, { useEffect, useState } from 'react';
import {
    View,
    FlatList,
    ActivityIndicator,
    StyleSheet,
    Text,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

import ImageCard from '../components/ImageCard';
import { fetchFlickrImages, fetchPlaceholderImages, } from '../utils/api';

const CACHE_KEY = 'FLICKR_CACHE';
const TIME_KEY = 'FLICKR_LAST_UPDATED';

export default function HomeScreen() {
    const [images, setImages] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [isOnline, setIsOnline] = useState(true);
    const [lastUpdated, setLastUpdated] = useState(null);

    useEffect(() => {
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsOnline(state.isConnected === true);
        });

        loadImages(false);

        return () => unsubscribe();
    }, []);

    const loadImages = async (isRefresh = false) => {
        if (isRefresh) setRefreshing(true);

        try {
            const cached = await AsyncStorage.getItem(CACHE_KEY);
            const cachedTime = await AsyncStorage.getItem(TIME_KEY);

            if (cached) {
                setImages(JSON.parse(cached));
                setLastUpdated(cachedTime);
                setLoading(false);
            }

            const net = await NetInfo.fetch();
            if (net.isConnected !== true) {
                //  Offline + no cache -> use placeholder
                if (!cached) {
                    const placeholder = await fetchPlaceholderImages();
                    const formatted = placeholder.map(p => ({
                        id: String(p.id),
                        url_s: p.thumbnailUrl,
                    }));
                    setImages(formatted);
                }
                return;
            }

            // Try Flickr first
            let freshData;
            try {
                freshData = await fetchFlickrImages();
            } catch {
                // Flickr failed -> fallback
                const placeholder = await fetchPlaceholderImages();
                freshData = placeholder.map(p => ({
                    id: String(p.id),
                    url_s: p.thumbnailUrl,
                }));
            }

            if (JSON.stringify(freshData) !== cached) {
                const time = new Date().toLocaleString();
                setImages(freshData);
                setLastUpdated(time);

                await AsyncStorage.setItem(CACHE_KEY, JSON.stringify(freshData));
                await AsyncStorage.setItem(TIME_KEY, time);
            }
        } catch (e) {
            console.log('Load error:', e);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };


    // Skeleton
    const SkeletonLoader = () => (
        <View>
            {[1, 2, 3, 4].map(i => (
                <View key={i} style={styles.skeleton} />
            ))}
        </View>
    );

    // SINGLE RETURN (SAFE)
    return (
        <View style={{ flex: 1 }}>
            {/* Network Status */}
            <View
                style={[
                    styles.networkBar,
                    { backgroundColor: isOnline ? '#2ecc71' : '#e74c3c' },
                ]}
            >
                <Text style={styles.networkText}>
                    {isOnline ? 'Online' : 'Offline'}
                </Text>
            </View>

            {/* Last Updated */}
            {typeof lastUpdated === 'string' && (
                <Text style={styles.updatedText}>
                    Last updated: {lastUpdated}
                </Text>
            )}

            {/* Full Loader */}
            {loading && images.length === 0 ? (
                <View style={styles.center}>
                    <ActivityIndicator size="large" />
                    <Text style={styles.loadingText}>Loading feed...</Text>
                </View>
            ) : !isOnline && images.length === 0 ? (
                //  Empty Offline State
                <View style={styles.center}>
                    <Text style={styles.emptyTitle}>You’re Offline</Text>
                    <Text style={styles.emptyText}>
                        Connect to the internet to load images.
                    </Text>
                </View>
            ) : (
                <FlatList
                    data={images}
                    keyExtractor={(item) => item.id}
                    renderItem={({ item }) =>
                        item?.url_s ? <ImageCard uri={item.url_s} /> : null
                    }
                    refreshing={refreshing}
                    onRefresh={() => loadImages(true)}
                    ListEmptyComponent={loading ? <SkeletonLoader /> : null}
                    showsVerticalScrollIndicator={false}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    center: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
    },
    networkBar: {
        padding: 6,
        alignItems: 'center',
    },
    networkText: {
        color: '#fff',
        fontWeight: '600',
    },
    updatedText: {
        textAlign: 'center',
        fontSize: 12,
        color: '#555',
        marginVertical: 6,
    },
    skeleton: {
        height: 150,
        backgroundColor: '#e0e0e0',
        margin: 8,
        borderRadius: 10,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
    },
    emptyText: {
        marginTop: 6,
        fontSize: 14,
        color: '#666',
    },
});
