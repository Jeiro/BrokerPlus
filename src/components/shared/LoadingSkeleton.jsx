import React from 'react';

const LoadingSkeleton = ({ type = 'card', count = 1, className = '' }) => {
    const skeletons = Array.from({ length: count }, (_, i) => i);

    const renderSkeleton = () => {
        switch (type) {
            case 'card':
                return (
                    <div className={`bg-white rounded-xl p-6 ${className}`}>
                        <div className="skeleton h-6 w-1/3 mb-4"></div>
                        <div className="skeleton h-4 w-full mb-2"></div>
                        <div className="skeleton h-4 w-5/6"></div>
                    </div>
                );

            case 'stat':
                return (
                    <div className={`bg-white rounded-xl p-6 ${className}`}>
                        <div className="flex items-center justify-between mb-4">
                            <div className="skeleton h-5 w-24"></div>
                            <div className="skeleton h-10 w-10 rounded-full"></div>
                        </div>
                        <div className="skeleton h-8 w-32 mb-2"></div>
                        <div className="skeleton h-4 w-20"></div>
                    </div>
                );

            case 'table-row':
                return (
                    <div className={`flex items-center space-x-4 py-4 border-b ${className}`}>
                        <div className="skeleton h-4 w-1/4"></div>
                        <div className="skeleton h-4 w-1/4"></div>
                        <div className="skeleton h-4 w-1/4"></div>
                        <div className="skeleton h-4 w-1/4"></div>
                    </div>
                );

            case 'chart':
                return (
                    <div className={`bg-white rounded-xl p-6 ${className}`}>
                        <div className="skeleton h-6 w-1/4 mb-6"></div>
                        <div className="skeleton h-64 w-full"></div>
                    </div>
                );

            case 'text':
                return <div className={`skeleton h-4 ${className}`}></div>;

            case 'circle':
                return <div className={`skeleton rounded-full ${className}`}></div>;

            default:
                return <div className={`skeleton ${className}`}></div>;
        }
    };

    return (
        <>
            {skeletons.map((_, index) => (
                <div key={index} className="animate-pulse">
                    {renderSkeleton()}
                </div>
            ))}
        </>
    );
};

export default LoadingSkeleton;
