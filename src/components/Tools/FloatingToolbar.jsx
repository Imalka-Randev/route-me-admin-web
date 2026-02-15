import React from 'react';
import { Button, Tooltip } from 'antd';
import { AlertOutlined, StopOutlined, CarOutlined, ClearOutlined, ToolOutlined } from '@ant-design/icons';

const FloatingToolbar = ({ activeTool, onToolSelect }) => {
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
        { key: 'clear', icon: <ClearOutlined />, label: 'Clear Selection', color: '#8c8c8c' },
    ];

    return (
        <div style={{
            position: 'absolute',
            top: '20px',
            left: '20px',
            zIndex: 1000,
            display: 'flex',
            flexDirection: 'column',
            gap: '8px',
            background: 'rgba(0, 0, 0, 0.65)',
            padding: '8px',
            borderRadius: '8px',
            backdropFilter: 'blur(4px)'
        }}>
            {tools.map((tool) => (
                <Tooltip key={tool.key} title={tool.label} placement="right">
                    <Button
                        type={activeTool === tool.key ? 'primary' : 'default'}
                        shape="circle"
                        size="large"
                        icon={tool.icon}
                        onClick={() => onToolSelect(tool.key === 'clear' ? null : tool.key)}
                        danger={tool.key === 'block'}
                        style={{
                            backgroundColor: activeTool === tool.key ? tool.color : 'transparent',
                            borderColor: activeTool === tool.key ? tool.color : '#fff',
                            color: activeTool === tool.key ? '#fff' : '#fff'
                        }}
                    />
                </Tooltip>
            ))}
        </div>
    );
};

export default FloatingToolbar;
