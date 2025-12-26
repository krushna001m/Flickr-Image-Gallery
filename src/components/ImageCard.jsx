import React from 'react';
import { Image, StyleSheet } from 'react-native';

export default function ImageCard({ uri }) {
    return <Image source={{ uri }} style={styles.image} />;
}

const styles = StyleSheet.create({
    image: {
        height: 250,
        margin: 10,
        borderRadius: 10,
    },
});
