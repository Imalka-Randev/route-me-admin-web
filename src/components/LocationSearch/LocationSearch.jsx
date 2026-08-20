import React, { useState, useRef, useEffect } from 'react';
import { AutoComplete, Input, Tooltip } from 'antd';
import { DragOutlined, BgColorsOutlined, VerticalAlignTopOutlined, VerticalAlignBottomOutlined, ZoomInOutlined, ZoomOutOutlined } from '@ant-design/icons';
import Draggable from 'react-draggable';
import { useLocationSearch } from './useLocationSearch';

const LocationSearch = ({ onSearch, layoutEditMode, layoutState, onLayoutUpdate }) => {
    const { query, options, isLoading, handleSearch, handleSelect, handleManualSubmit } = useLocationSearch(onSearch);
    const [inHeader, setInHeader] = useState(false);
    
    // Internal state synced with props
    const [width, setWidth] = useState(layoutState?.width || 380);
    const [position, setPosition] = useState({ x: layoutState?.x || 0, y: layoutState?.y || 0 });
    const [theme, setTheme] = useState(layoutState?.theme || 'dark');
    const [placement, setPlacement] = useState(layoutState?.placement || 'bottomLeft');
    const [scale, setScale] = useState(layoutState?.scale || 1);
    const nodeRef = useRef(null);

    useEffect(() => {
        if (layoutState) {
            setWidth(layoutState.width || 380);
            setPosition({ x: layoutState.x || 0, y: layoutState.y || 0 });
            if (layoutState.theme) setTheme(layoutState.theme);
            if (layoutState.placement) setPlacement(layoutState.placement);
            if (layoutState.scale) setScale(layoutState.scale);
        }
    }, [layoutState]);

    const handleDrag = (e, data) => {
        if (data.y < -10) {
            if (!inHeader) setInHeader(true);
        } else {
            if (inHeader) setInHeader(false);
        }
    };

    const handleDragStop = (e, data) => {
        const newPos = { x: data.x, y: data.y };
        setPosition(newPos);
        onLayoutUpdate({ x: newPos.x, y: newPos.y, width, theme, placement, scale });
    };

    const startResize = (e) => {
        e.preventDefault();
        e.stopPropagation();
        const startX = e.clientX;
        const startWidth = width;

        const onMouseMove = (moveEvent) => {
            // Dragging left (negative delta) should increase width
            const deltaX = moveEvent.clientX - startX;
            let newWidth = startWidth - deltaX;
            if (newWidth < 250) newWidth = 250;
            if (newWidth > 800) newWidth = 800;
            setWidth(newWidth);
        };

        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
            // After resizing, update parent
            // (We can't easily read final width here without a ref, so we use a functional update or rely on next render)
        };

        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };

    // Update parent after width/theme/placement/scale changes
    useEffect(() => {
        if (layoutEditMode) {
            onLayoutUpdate({ x: position.x, y: position.y, width, theme, placement, scale });
        }
    }, [width, theme, placement, scale]); // Sync changes to parent

    const toggleTheme = () => {
        setTheme(theme === 'dark' ? 'light' : 'dark');
    };

    const togglePlacement = () => {
        setPlacement(placement === 'bottomLeft' ? 'topLeft' : 'bottomLeft');
    };

    const changeScale = (delta) => {
        const newScale = Math.max(0.5, Math.min(2, scale + delta));
        setScale(newScale);
        if (layoutEditMode && onLayoutUpdate) {
            onLayoutUpdate({ x: position.x, y: position.y, width, theme, placement, scale: newScale });
        }
    };


    return (
        <Draggable 
            handle=".search-drag-handle" 
            position={position}
            onDrag={handleDrag} 
            onStop={handleDragStop}
            nodeRef={nodeRef} 
            disabled={!layoutEditMode}
            scale={scale}
        >
            <div ref={nodeRef} style={{
                position: 'absolute',
                top: '20px',
                right: '20px',
                zIndex: 1100, // High enough to overlap header if needed
            }}>
                <div style={{
                    background: inHeader ? 'rgba(255, 255, 255, 0.9)' : (theme === 'dark' ? 'rgba(0, 0, 0, 0.65)' : 'rgba(255, 255, 255, 0.9)'),
                    color: theme === 'dark' ? '#fff' : '#000',
                    padding: '8px',
                    borderRadius: '8px',
                    backdropFilter: 'blur(4px)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: layoutEditMode ? 'none' : 'background 0.3s ease',
                    boxShadow: (inHeader || theme === 'light') ? '0 4px 12px rgba(0,0,0,0.15)' : 'none',
                    width: `${width}px`,
                    transform: `scale(${scale})`,
                    transformOrigin: 'top right'
                }}>
                    {layoutEditMode && (
                        <div 
                            style={{
                                position: 'absolute',
                                top: '-40px',
                                right: '0',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                background: 'rgba(0,0,0,0.65)',
                                borderRadius: '8px',
                                padding: '4px 8px',
                                backdropFilter: 'blur(10px)',
                                border: '1px solid rgba(255,255,255,0.1)'
                            }}
                        >
                            <div 
                                style={{
                                    cursor: 'ew-resize',
                                    padding: '0 4px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    borderRight: '1px solid rgba(255,255,255,0.2)',
                                    color: '#bbb',
                                    fontSize: '16px'
                                }}
                                onMouseDown={startResize}
                                title="Drag to resize width"
                            >
                                ↔
                            </div>
                            <Tooltip title="Drag to move">
                                <div 
                                    className="search-drag-handle"
                                    style={{
                                        cursor: 'grab',
                                        color: '#bbb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '0 4px'
                                    }}
                                >
                                    <DragOutlined style={{ fontSize: '18px' }} />
                                </div>
                            </Tooltip>
                            <Tooltip title="Toggle Theme (Dark/Light)">
                                <div 
                                    onClick={toggleTheme}
                                    style={{
                                        cursor: 'pointer',
                                        color: '#bbb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '0 4px'
                                    }}
                                >
                                    <BgColorsOutlined style={{ fontSize: '16px' }} />
                                </div>
                            </Tooltip>
                            <Tooltip title={`Suggestions Appears ${placement === 'bottomLeft' ? 'Below' : 'Above'}`}>
                                <div 
                                    onClick={togglePlacement}
                                    style={{
                                        cursor: 'pointer',
                                        color: '#bbb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '0 4px'
                                    }}
                                >
                                    {placement === 'bottomLeft' ? <VerticalAlignBottomOutlined style={{ fontSize: '16px' }} /> : <VerticalAlignTopOutlined style={{ fontSize: '16px' }} />}
                                </div>
                            </Tooltip>
                            <Tooltip title="Increase Size">
                                <div 
                                    onClick={() => changeScale(0.1)}
                                    style={{
                                        cursor: 'pointer',
                                        color: '#bbb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '0 4px'
                                    }}
                                >
                                    <ZoomInOutlined style={{ fontSize: '16px' }} />
                                </div>
                            </Tooltip>
                            <Tooltip title="Decrease Size">
                                <div 
                                    onClick={() => changeScale(-0.1)}
                                    style={{
                                        cursor: 'pointer',
                                        color: '#bbb',
                                        display: 'flex',
                                        alignItems: 'center',
                                        padding: '0 4px'
                                    }}
                                >
                                    <ZoomOutOutlined style={{ fontSize: '16px' }} />
                                </div>
                            </Tooltip>
                        </div>
                    )}
                <AutoComplete
                    options={options}
                    style={{ width: '100%', flex: 1 }}
                    onSelect={handleSelect}
                    value={query}
                    onChange={handleSearch}
                    popupMatchSelectWidth={true}
                    placement={placement}
                >
                    <Input.Search
                        placeholder="Search Sri Lanka address or Lat,Lng"
                        onSearch={handleManualSubmit}
                        loading={isLoading}
                        enterButton
                        allowClear
                    />
                </AutoComplete>
                </div>
            </div>
        </Draggable>
    );
};

export default LocationSearch;
