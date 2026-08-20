import React, { useRef, useState, useEffect } from 'react';
import { Button, Tooltip, Space } from 'antd';
import { AlertOutlined, StopOutlined, CarOutlined, ClearOutlined, ToolOutlined, DragOutlined, RotateRightOutlined, ZoomInOutlined, ZoomOutOutlined } from '@ant-design/icons';
import Draggable from 'react-draggable';

const FloatingToolbar = ({ activeTool, onToolSelect, layoutEditMode, layoutState, onLayoutUpdate }) => {
    const nodeRef = useRef(null);
    const [isHorizontal, setIsHorizontal] = useState(layoutState?.isHorizontal || false);
    const [position, setPosition] = useState({ x: layoutState?.x || 0, y: layoutState?.y || 0 });
    const [scale, setScale] = useState(layoutState?.scale || 1);

    useEffect(() => {
        if (layoutState) {
            setIsHorizontal(layoutState.isHorizontal || false);
            setPosition({ x: layoutState.x || 0, y: layoutState.y || 0 });
            if (layoutState.scale) setScale(layoutState.scale);
        }
    }, [layoutState]);

    const handleDragStop = (e, data) => {
        const newPos = { x: data.x, y: data.y };
        setPosition(newPos);
        if (onLayoutUpdate) {
            onLayoutUpdate({ x: newPos.x, y: newPos.y, isHorizontal, scale });
        }
    };

    const toggleOrientation = () => {
        const newIsHorizontal = !isHorizontal;
        setIsHorizontal(newIsHorizontal);
        if (onLayoutUpdate) {
            onLayoutUpdate({ x: position.x, y: position.y, isHorizontal: newIsHorizontal, scale });
        }
    };

    // Sync scale changes to parent
    useEffect(() => {
        if (layoutEditMode && onLayoutUpdate) {
            onLayoutUpdate({ x: position.x, y: position.y, isHorizontal, scale });
        }
    }, [scale]);

    const changeScale = (delta) => {
        const newScale = Math.max(0.5, Math.min(2, scale + delta));
        setScale(newScale);
        if (onLayoutUpdate) {
            onLayoutUpdate({ x: position.x, y: position.y, isHorizontal, scale: newScale });
        }
    };

    const tools = [
        { key: 'block', icon: <StopOutlined />, label: 'Road Block', color: '#ff4d4f' },
        { key: 'accident', icon: <AlertOutlined />, label: 'Accident', color: '#faad14' },
        { key: 'construction', icon: <ToolOutlined />, label: 'Construction', color: '#faad14' },
        { key: 'traffic', icon: <CarOutlined />, label: 'Heavy Traffic', color: '#1890ff' },
        { key: 'crossing', icon: <span style={{ fontSize: '20px' }}>🚸</span>, label: 'Crossing Zone', color: '#9b59b6' },
        { key: 'animal', icon: <span style={{ fontSize: '20px' }}>🐾</span>, label: 'Animal Crossing', color: '#e67e22' },
        { key: 'danger_road', icon: <span style={{ fontSize: '20px' }}>🛣️</span>, label: 'Danger Road', color: '#f1c40f' },
        { key: 'danger_area', icon: <span style={{ fontSize: '20px' }}>⛔</span>, label: 'Danger Area', color: '#e74c3c' },
        { key: 'busstop', icon: <span style={{ fontSize: '20px' }}>🚏</span>, label: 'Bus Stop', color: '#52c41a' },
        { key: 'railway_gate', icon: <span style={{ fontSize: '20px' }}>🚧</span>, label: 'Railway Gate', color: '#c0392b' },
        { key: 'clear', icon: <ClearOutlined />, label: 'Clear Selection', color: '#8c8c8c' },
    ];

    return (
        <>
            <style>
                {`
                .mac-dock-btn {
                    transition: all 0.2s cubic-bezier(0.25, 1, 0.5, 1) !important;
                }
                .mac-dock-btn:hover {
                    transform: scale(1.3);
                    z-index: 10;
                    box-shadow: 0 8px 16px rgba(0,0,0,0.3);
                }
                `}
            </style>
            <Draggable 
                handle=".drag-handle" 
                nodeRef={nodeRef} 
                disabled={!layoutEditMode}
                position={position}
                onStop={handleDragStop}
                scale={scale}
            >
                <div ref={nodeRef} style={{
                    position: 'absolute',
                    top: '20px',
                    left: '20px',
                    zIndex: 1000
                }}>
                    <div style={{
                        display: 'flex',
                        flexDirection: isHorizontal ? 'row' : 'column',
                        gap: '12px',
                        background: 'rgba(0, 0, 0, 0.65)',
                        padding: '12px 8px', // Consistent padding
                        borderRadius: '16px',
                        backdropFilter: 'blur(10px)',
                        cursor: 'default',
                        border: '1px solid rgba(255,255,255,0.1)',
                        transform: `scale(${scale})`,
                        transformOrigin: 'top left',
                        alignItems: 'center'
                    }}>
                        {layoutEditMode && (
                            <div 
                                style={{
                                    position: 'absolute',
                                    top: '-40px',
                                    left: '0',
                                    display: 'flex',
                                    flexDirection: 'row', // Always horizontal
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
                                className="drag-handle" 
                                style={{ 
                                    cursor: 'grab', 
                                    color: '#bbb', 
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                                title="Drag to move"
                            >
                                <DragOutlined style={{ fontSize: '18px' }} />
                            </div>
                            <div 
                                onClick={toggleOrientation}
                                style={{
                                    cursor: 'pointer',
                                    color: '#bbb',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center'
                                }}
                                title="Rotate Toolbar"
                            >
                                <RotateRightOutlined style={{ fontSize: '16px' }} />
                            </div>
                            <div 
                                onClick={() => changeScale(0.1)}
                                style={{ cursor: 'pointer', color: '#bbb' }}
                                title="Increase Size"
                            >
                                <ZoomInOutlined style={{ fontSize: '16px' }} />
                            </div>
                            <div 
                                onClick={() => changeScale(-0.1)}
                                style={{ cursor: 'pointer', color: '#bbb' }}
                                title="Decrease Size"
                            >
                                <ZoomOutOutlined style={{ fontSize: '16px' }} />
                            </div>
                        </div>
                    )}
                    {tools.map((tool) => (
                        <Tooltip key={tool.key} title={tool.label} placement={isHorizontal ? "top" : "right"}>
                            <Button
                                className="mac-dock-btn"
                                type={activeTool === tool.key ? 'primary' : 'default'}
                                shape="circle"
                                size="large"
                                icon={tool.icon}
                                onClick={() => onToolSelect(tool.key === 'clear' ? null : tool.key)}
                                danger={tool.key === 'block'}
                                style={{
                                    backgroundColor: activeTool === tool.key ? tool.color : 'rgba(255,255,255,0.1)',
                                    borderColor: activeTool === tool.key ? tool.color : 'transparent',
                                    color: activeTool === tool.key ? '#fff' : '#fff'
                                }}
                            />
                        </Tooltip>
                    ))}
                    </div>
                </div>
            </Draggable>
        </>
    );
};

export default FloatingToolbar;
