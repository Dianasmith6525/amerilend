const { Loader } = require('@googlemaps/js-api-loader');

class GoogleMapsService {
    constructor() {
        this.apiKey = process.env.GOOGLE_MAPS_API_KEY;
        this.isConfigured = !!this.apiKey;
        
        if (!this.apiKey) {
            throw new Error('Google Maps API key not configured. Please set GOOGLE_MAPS_API_KEY environment variable.');
        }
        
        this.loader = new Loader({
            apiKey: this.apiKey,
            version: "weekly",
            libraries: ["places", "geometry"]
        });
        console.log('✅ Google Maps service initialized');

        // Base URLs for Google Maps APIs
        this.baseUrls = {
            geocoding: 'https://maps.googleapis.com/maps/api/geocode/json',
            places: 'https://maps.googleapis.com/maps/api/place/details/json',
            addressValidation: 'https://addressvalidation.googleapis.com/v1:validateAddress'
        };
    }

    async validateAddress(address) {
        try {
            if (!this.isConfigured) {
                return this.mockAddressValidation(address);
            }

            const response = await fetch(`${this.baseUrls.addressValidation}?key=${this.apiKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    address: {
                        addressLines: [address.street],
                        locality: address.city,
                        administrativeArea: address.state,
                        postalCode: address.zipCode,
                        regionCode: 'US'
                    }
                })
            });

            const data = await response.json();
            
            if (data.result) {
                return this.processValidationResult(data.result, address);
            } else {
                throw new Error('No validation result returned');
            }

        } catch (error) {
            console.error('Address validation failed:', error.message);
            return this.mockAddressValidation(address);
        }
    }

    async geocodeAddress(addressString) {
        try {
            if (!this.isConfigured) {
                return this.mockGeocoding(addressString);
            }

            const response = await fetch(
                `${this.baseUrls.geocoding}?address=${encodeURIComponent(addressString)}&key=${this.apiKey}`
            );
            
            const data = await response.json();
            
            if (data.status === 'OK' && data.results.length > 0) {
                const result = data.results[0];
                
                return {
                    success: true,
                    address: result.formatted_address,
                    coordinates: {
                        lat: result.geometry.location.lat,
                        lng: result.geometry.location.lng
                    },
                    placeId: result.place_id,
                    components: this.parseAddressComponents(result.address_components),
                    accuracy: this.getAccuracyScore(result.geometry.location_type),
                    types: result.types
                };
            } else {
                throw new Error(`Geocoding failed: ${data.status}`);
            }

        } catch (error) {
            console.error('Geocoding failed:', error.message);
            return this.mockGeocoding(addressString);
        }
    }

    async reverseGeocode(lat, lng) {
        try {
            if (!this.isConfigured) {
                return this.mockReverseGeocoding(lat, lng);
            }

            const response = await fetch(
                `${this.baseUrls.geocoding}?latlng=${lat},${lng}&key=${this.apiKey}`
            );
            
            const data = await response.json();
            
            if (data.status === 'OK' && data.results.length > 0) {
                const result = data.results[0];
                
                return {
                    success: true,
                    address: result.formatted_address,
                    components: this.parseAddressComponents(result.address_components),
                    placeId: result.place_id,
                    types: result.types
                };
            } else {
                throw new Error(`Reverse geocoding failed: ${data.status}`);
            }

        } catch (error) {
            console.error('Reverse geocoding failed:', error.message);
            return this.mockReverseGeocoding(lat, lng);
        }
    }

    async findNearbyBranches(userLocation, radius = 25) {
        try {
            // Mock branch locations for AmeriLend
            const branches = [
                {
                    id: 'branch-001',
                    name: 'AmeriLend Downtown Branch',
                    address: '123 Financial District, New York, NY 10004',
                    phone: '(212) 555-0100',
                    coordinates: { lat: 40.7074, lng: -74.0113 },
                    hours: {
                        monday: '9:00 AM - 5:00 PM',
                        tuesday: '9:00 AM - 5:00 PM',
                        wednesday: '9:00 AM - 5:00 PM',
                        thursday: '9:00 AM - 5:00 PM',
                        friday: '9:00 AM - 5:00 PM',
                        saturday: '10:00 AM - 2:00 PM',
                        sunday: 'Closed'
                    },
                    services: ['loan_applications', 'account_services', 'financial_counseling']
                },
                {
                    id: 'branch-002',
                    name: 'AmeriLend Midtown Branch',
                    address: '456 Business Ave, New York, NY 10016',
                    phone: '(212) 555-0200',
                    coordinates: { lat: 40.7505, lng: -73.9776 },
                    hours: {
                        monday: '8:30 AM - 6:00 PM',
                        tuesday: '8:30 AM - 6:00 PM',
                        wednesday: '8:30 AM - 6:00 PM',
                        thursday: '8:30 AM - 6:00 PM',
                        friday: '8:30 AM - 6:00 PM',
                        saturday: '9:00 AM - 3:00 PM',
                        sunday: 'Closed'
                    },
                    services: ['loan_applications', 'account_services', 'business_loans']
                }
            ];

            // Calculate distances
            const branchesWithDistance = branches.map(branch => ({
                ...branch,
                distance: this.calculateDistance(
                    userLocation.lat, userLocation.lng,
                    branch.coordinates.lat, branch.coordinates.lng
                )
            }));

            // Filter by radius and sort by distance
            const nearbyBranches = branchesWithDistance
                .filter(branch => branch.distance <= radius)
                .sort((a, b) => a.distance - b.distance);

            return {
                success: true,
                branches: nearbyBranches,
                totalFound: nearbyBranches.length,
                searchRadius: radius,
                userLocation: userLocation
            };

        } catch (error) {
            console.error('Failed to find nearby branches:', error.message);
            return {
                success: false,
                error: error.message,
                branches: []
            };
        }
    }

    async getDirections(from, to) {
        try {
            if (!this.isConfigured) {
                return this.mockDirections(from, to);
            }

            // For directions, we'd typically use the Google Directions API
            // This is a simplified version that returns the Google Maps URL
            const fromStr = typeof from === 'string' ? from : `${from.lat},${from.lng}`;
            const toStr = typeof to === 'string' ? to : `${to.lat},${to.lng}`;
            
            const directionsUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(fromStr)}&destination=${encodeURIComponent(toStr)}`;
            
            return {
                success: true,
                directionsUrl: directionsUrl,
                from: fromStr,
                to: toStr,
                estimatedTime: '15-20 minutes', // This would come from the actual API
                estimatedDistance: '8.5 miles'
            };

        } catch (error) {
            console.error('Failed to get directions:', error.message);
            return this.mockDirections(from, to);
        }
    }

    async verifyBusinessAddress(businessData) {
        try {
            const addressString = `${businessData.street}, ${businessData.city}, ${businessData.state} ${businessData.zipCode}`;
            
            const geocodeResult = await this.geocodeAddress(addressString);
            
            if (!geocodeResult.success) {
                return {
                    success: false,
                    error: 'Address could not be verified',
                    confidence: 0
                };
            }

            // Enhanced verification for business addresses
            const verification = {
                success: true,
                originalAddress: addressString,
                verifiedAddress: geocodeResult.address,
                coordinates: geocodeResult.coordinates,
                confidence: this.calculateConfidenceScore(businessData, geocodeResult),
                addressMatch: this.compareAddresses(businessData, geocodeResult.components),
                businessIndicators: this.checkBusinessIndicators(geocodeResult.types),
                recommendations: []
            };

            // Add recommendations based on verification results
            if (verification.confidence < 0.8) {
                verification.recommendations.push('Consider verifying address with additional documentation');
            }

            if (!verification.businessIndicators.isCommercial) {
                verification.recommendations.push('Address appears to be residential - verify business location');
            }

            return verification;

        } catch (error) {
            console.error('Business address verification failed:', error.message);
            return {
                success: false,
                error: error.message,
                confidence: 0
            };
        }
    }

    // Risk assessment based on location
    async assessLocationRisk(address) {
        try {
            const geocodeResult = await this.geocodeAddress(address);
            
            if (!geocodeResult.success) {
                return {
                    riskLevel: 'unknown',
                    score: 50,
                    factors: ['Address could not be verified']
                };
            }

            // Mock risk assessment - in reality, this would use demographic and economic data
            const riskFactors = [];
            let riskScore = 50; // Base score

            // Example risk factors (these would be based on real data)
            const zipCode = geocodeResult.components.postal_code;
            
            if (zipCode) {
                // Mock: certain zip codes have different risk profiles
                const highRiskZips = ['10001', '90210', '33139']; // Example
                const lowRiskZips = ['10004', '94107', '98101']; // Example
                
                if (highRiskZips.includes(zipCode)) {
                    riskScore += 20;
                    riskFactors.push('High-risk zip code area');
                } else if (lowRiskZips.includes(zipCode)) {
                    riskScore -= 15;
                    riskFactors.push('Low-risk zip code area');
                }
            }

            // Distance from major cities
            const majorCities = [
                { name: 'New York', lat: 40.7128, lng: -74.0060 },
                { name: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
                { name: 'Chicago', lat: 41.8781, lng: -87.6298 }
            ];

            const distanceToNearestCity = Math.min(...majorCities.map(city =>
                this.calculateDistance(
                    geocodeResult.coordinates.lat,
                    geocodeResult.coordinates.lng,
                    city.lat,
                    city.lng
                )
            ));

            if (distanceToNearestCity > 100) {
                riskScore += 10;
                riskFactors.push('Remote location');
            }

            // Determine risk level
            let riskLevel = 'medium';
            if (riskScore < 40) riskLevel = 'low';
            else if (riskScore > 70) riskLevel = 'high';

            return {
                riskLevel: riskLevel,
                score: Math.max(0, Math.min(100, riskScore)),
                factors: riskFactors,
                coordinates: geocodeResult.coordinates,
                verifiedAddress: geocodeResult.address
            };

        } catch (error) {
            console.error('Location risk assessment failed:', error.message);
            return {
                riskLevel: 'unknown',
                score: 50,
                factors: ['Assessment failed'],
                error: error.message
            };
        }
    }

    // Utility methods
    parseAddressComponents(components) {
        const parsed = {};
        
        components.forEach(component => {
            const types = component.types;
            
            if (types.includes('street_number')) {
                parsed.streetNumber = component.long_name;
            }
            if (types.includes('route')) {
                parsed.streetName = component.long_name;
            }
            if (types.includes('locality')) {
                parsed.city = component.long_name;
            }
            if (types.includes('administrative_area_level_1')) {
                parsed.state = component.short_name;
            }
            if (types.includes('postal_code')) {
                parsed.postal_code = component.long_name;
            }
            if (types.includes('country')) {
                parsed.country = component.short_name;
            }
        });
        
        return parsed;
    }

    calculateDistance(lat1, lng1, lat2, lng2) {
        const R = 3959; // Earth's radius in miles
        const dLat = this.toRadians(lat2 - lat1);
        const dLng = this.toRadians(lng2 - lng1);
        
        const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
                  Math.cos(this.toRadians(lat1)) * Math.cos(this.toRadians(lat2)) *
                  Math.sin(dLng / 2) * Math.sin(dLng / 2);
        
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        return R * c;
    }

    toRadians(degrees) {
        return degrees * (Math.PI / 180);
    }

    getAccuracyScore(locationType) {
        const accuracyMap = {
            'ROOFTOP': 1.0,
            'RANGE_INTERPOLATED': 0.8,
            'GEOMETRIC_CENTER': 0.6,
            'APPROXIMATE': 0.4
        };
        
        return accuracyMap[locationType] || 0.5;
    }

    calculateConfidenceScore(originalData, verifiedData) {
        let confidence = 1.0;
        
        // Compare components and reduce confidence for mismatches
        if (originalData.city && verifiedData.components.city) {
            if (originalData.city.toLowerCase() !== verifiedData.components.city.toLowerCase()) {
                confidence -= 0.3;
            }
        }
        
        if (originalData.state && verifiedData.components.state) {
            if (originalData.state !== verifiedData.components.state) {
                confidence -= 0.4;
            }
        }
        
        if (originalData.zipCode && verifiedData.components.postal_code) {
            if (originalData.zipCode !== verifiedData.components.postal_code) {
                confidence -= 0.2;
            }
        }
        
        return Math.max(0, confidence);
    }

    compareAddresses(original, verified) {
        return {
            streetMatch: this.fuzzyMatch(original.street, verified.streetName),
            cityMatch: this.fuzzyMatch(original.city, verified.city),
            stateMatch: original.state === verified.state,
            zipMatch: original.zipCode === verified.postal_code
        };
    }

    fuzzyMatch(str1, str2) {
        if (!str1 || !str2) return false;
        return str1.toLowerCase().includes(str2.toLowerCase()) || 
               str2.toLowerCase().includes(str1.toLowerCase());
    }

    checkBusinessIndicators(types) {
        const commercialTypes = [
            'establishment', 'point_of_interest', 'store',
            'bank', 'finance', 'real_estate_agency'
        ];
        
        const residentialTypes = [
            'subpremise', 'floor'
        ];
        
        return {
            isCommercial: types.some(type => commercialTypes.includes(type)),
            isResidential: types.some(type => residentialTypes.includes(type)),
            types: types
        };
    }

    processValidationResult(result, originalAddress) {
        return {
            success: true,
            original: originalAddress,
            validated: result.address,
            verdict: result.verdict,
            confidence: result.addressComplete ? 1.0 : 0.7,
            corrections: result.geocode?.correctedAddress || null,
            coordinates: result.geocode ? {
                lat: result.geocode.location.latitude,
                lng: result.geocode.location.longitude
            } : null
        };
    }

    // Mock methods for when API is not configured
    mockAddressValidation(address) {
        return {
            success: true,
            original: address,
            validated: {
                addressLines: [`${address.street} (Verified)`],
                locality: address.city,
                administrativeArea: address.state,
                postalCode: address.zipCode
            },
            verdict: 'DELIVERABLE',
            confidence: 0.95,
            coordinates: {
                lat: 40.7128 + (Math.random() - 0.5) * 0.1,
                lng: -74.0060 + (Math.random() - 0.5) * 0.1
            },
            mock: true
        };
    }

    mockGeocoding(address) {
        return {
            success: true,
            address: `${address} (Mock Verified)`,
            coordinates: {
                lat: 40.7128 + (Math.random() - 0.5) * 0.1,
                lng: -74.0060 + (Math.random() - 0.5) * 0.1
            },
            placeId: `mock-place-${Date.now()}`,
            components: {
                streetNumber: '123',
                streetName: 'Mock Street',
                city: 'New York',
                state: 'NY',
                postal_code: '10001',
                country: 'US'
            },
            accuracy: 0.95,
            types: ['street_address'],
            mock: true
        };
    }

    mockReverseGeocoding(lat, lng) {
        return {
            success: true,
            address: `123 Mock Street, New York, NY 10001`,
            components: {
                streetNumber: '123',
                streetName: 'Mock Street',
                city: 'New York',
                state: 'NY',
                postal_code: '10001',
                country: 'US'
            },
            placeId: `mock-place-${Date.now()}`,
            types: ['street_address'],
            mock: true
        };
    }

    mockDirections(from, to) {
        return {
            success: true,
            directionsUrl: `https://www.google.com/maps/dir/${encodeURIComponent(from)}/${encodeURIComponent(to)}`,
            from: from,
            to: to,
            estimatedTime: '12-18 minutes',
            estimatedDistance: '6.2 miles',
            mock: true
        };
    }
}

// Export both the class and an instance for easy use
const googleMapsService = new GoogleMapsService();

module.exports = {
    GoogleMapsService,
    validateAddress: (address) => googleMapsService.validateAddress(address),
    geocodeAddress: (address) => googleMapsService.geocodeAddress(address),
    reverseGeocode: (lat, lng) => googleMapsService.reverseGeocode(lat, lng),
    findNearbyBranches: (lat, lng, radius) => googleMapsService.findNearbyBranches(lat, lng, radius),
    assessLocationRisk: (address) => googleMapsService.assessLocationRisk(address),
    getDirections: (from, to) => googleMapsService.getDirections(from, to),
    default: googleMapsService
};